// TIDEBINDER run engine: seeded RNG, branching maps, combat rules.
import { CARDS, RELICS, FOES, EVENTS, cardById } from "./data.js";

export function makeRng(seed) {
  let a = seed >>> 0 || 1;
  return function rng() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const pick = (rng, arr) => arr[Math.floor(rng() * arr.length)];
export function shuffle(rng, arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const NODE_KINDS = ["fight", "fight", "fight", "elite", "event", "shop", "rest", "treasure"];
export function buildActMap(rng, actIndex) {
  const floors = [];
  for (let floor = 0; floor < 15; floor++) {
    const lanes = floor === 14 ? 1 : 3;
    const row = [];
    for (let lane = 0; lane < lanes; lane++) {
      let kind = pick(rng, NODE_KINDS);
      if (floor === 0) kind = "fight";
      if (floor === 7) kind = lane === 1 ? "treasure" : pick(rng, ["fight", "event", "shop"]);
      if (floor === 13) kind = lane === 1 ? "rest" : pick(rng, ["elite", "shop", "rest"]);
      if (floor === 14) kind = "boss";
      row.push({ id: `a${actIndex}f${floor}l${lane}`, act: actIndex, floor, lane, kind, done: false });
    }
    floors.push(row);
  }
  return floors;
}

export function starterDeck() {
  const byName = (n) => CARDS.find((c) => c.name === n).id;
  return [
    byName("Riptide"), byName("Riptide"), byName("Harpoon Cast"), byName("Foam Dagger"),
    byName("Knotward"), byName("Knotward"), byName("Sailcloth Guard"), byName("Rope Trick"),
    byName("Lantern Wake"), byName("Chart the Deep"),
  ].map((id) => ({ id, up: false }));
}

export function newRun(seed) {
  const rng = makeRng(seed);
  return {
    seed, rngState: seed, screen: "title", act: 0, floor: -1, lane: 1,
    maps: [buildActMap(rng, 0), buildActMap(rng, 1), buildActMap(rng, 2)],
    hp: 80, maxHp: 80, gold: 99, deck: starterDeck(),
    relics: [RELICS[0]], potions: ["Tide Draught", "Coral Tonic"],
    kills: 0, cardsPlayed: 0, turns: 0, score: 0, deathSaved: false,
    combat: null, reward: null, shop: null, event: null, message: "",
    rng,
  };
}
export const hasRelic = (run, hook) => run.relics.some((r) => r.hook === hook);

export function foesForNode(run, node) {
  const pool = FOES.filter((f) => f.act === node.act + 1 && !f.boss);
  if (node.kind === "boss") return [FOES.find((f) => f.act === node.act + 1 && f.boss)];
  const count = node.kind === "elite" ? 2 : 1 + Math.floor(run.rng() * 3);
  const scale = node.kind === "elite" ? 1.45 : 1;
  return Array.from({ length: count }, () => {
    const base = pick(run.rng, pool);
    return { ...base, hp: Math.round(base.hp * scale), atk: Math.round(base.atk * (node.kind === "elite" ? 1.25 : 1)) };
  });
}

function intentFor(run, foe, turn) {
  const cycle = foe.boss
    ? ["attack", "buff", "attack", "debuff", "attack", "summon"]
    : ["attack", "attack", "defend", "attack", "debuff"];
  const kind = cycle[(turn + foe.name.length) % cycle.length];
  if (kind === "attack") return { kind, label: `⚔ ${foe.atk + (foe.strength || 0)}`, amount: foe.atk + (foe.strength || 0) };
  if (kind === "defend") return { kind, label: `🛡 ${Math.round(foe.atk * 0.9)}`, amount: Math.round(foe.atk * 0.9) };
  if (kind === "buff") return { kind, label: "⬆ Strength", amount: 2 };
  if (kind === "summon") return { kind, label: "🌊 Surge", amount: foe.atk };
  return { kind, label: "☠ Hex", amount: 1 };
}

export function startCombat(run, node, forcedFoes) {
  const foes = (forcedFoes || foesForNode(run, node)).map((f, i) => ({
    ...f, uid: i, maxHp: f.hp, block: 0, strength: 0,
    statuses: { Soaked: 0, Barnacled: 0, Reef: 0, Weak: 0, Vulnerable: 0 },
    intent: null,
  }));
  const c = {
    node, foes, turn: 1, tide: "flow", tideTurns: 0,
    energy: 3 + (hasRelic(run, "startEnergy") ? 1 : 0) + (hasRelic(run, "energyEvery") ? 1 : 0),
    maxEnergy: 3, block: 0, strength: hasRelic(run, "startStrength") ? 1 : 0,
    drawPile: shuffle(run.rng, run.deck), hand: [], discard: [], exhaust: [],
    playedThisTurn: 0, log: [], over: false, won: false, shake: 0, flash: "",
  };
  if (hasRelic(run, "energyEvery")) run.hp -= 2;
  if (hasRelic(run, "startSoaked")) foes.forEach((f) => (f.statuses.Soaked += 2));
  if (hasRelic(run, "startWeak")) foes.forEach((f) => (f.statuses.Weak += 1));
  foes.forEach((f) => (f.intent = intentFor(run, f, 1)));
  drawCards(run, c, 5 + (hasRelic(run, "firstDraw") ? 1 : 0));
  run.combat = c;
  run.screen = "combat";
  return c;
}

export function drawCards(run, c, n) {
  for (let i = 0; i < n; i++) {
    if (!c.drawPile.length) {
      if (!c.discard.length) break;
      c.drawPile = shuffle(run.rng, c.discard);
      c.discard = [];
    }
    if (c.hand.length < 10) c.hand.push(c.drawPile.pop());
  }
}

export function cardCost(run, cardInst) {
  const card = cardById(cardInst.id);
  let cost = card.cost;
  if (card.family === "lantern" && hasRelic(run, "lanternCheap")) cost = Math.max(0, cost - 1);
  return cost;
}

function damageFoe(run, c, foe, raw) {
  let dmg = raw + c.strength;
  if (foe.statuses.Vulnerable > 0) dmg = Math.round(dmg * 1.5);
  if (foe.statuses.Soaked > 0) dmg += 1;
  const blocked = Math.min(foe.block, dmg);
  foe.block -= blocked;
  foe.hp -= dmg - blocked;
  c.flash = foe.name;
  c.shake = Math.min(10, 3 + dmg / 3);
  c.log.push(`${foe.name} takes ${dmg - blocked}`);
  if (hasRelic(run, "attackReef")) foe.statuses.Reef += 1;
  if (foe.hp <= 0) { foe.hp = 0; run.kills++; run.score += foe.boss ? 500 : 40; }
}

export function playCard(run, handIndex, targetUid) {
  const c = run.combat;
  if (!c || c.over) return { ok: false, why: "no combat" };
  const inst = c.hand[handIndex];
  if (!inst) return { ok: false, why: "no card" };
  const card = cardById(inst.id);
  const cost = cardCost(run, inst);
  if (cost > c.energy) return { ok: false, why: "not enough energy" };
  const alive = c.foes.filter((f) => f.hp > 0);
  const target = alive.find((f) => f.uid === targetUid) || alive[0];
  c.energy -= cost;
  c.hand.splice(handIndex, 1);
  run.cardsPlayed++;
  c.playedThisTurn++;
  const up = inst.up ? 1.35 : 1;
  const fx = card.fx;
  const tideMatch = card.tide && card.tide === c.tide;
  if (fx.flipTide) flipTide(run, c);
  if (fx.dmg) {
    const targets = fx.all ? alive : [target];
    for (const t of targets) {
      for (let h = 0; h < (fx.hits || 1); h++) {
        let dmg = Math.round(fx.dmg * up);
        if (tideMatch && c.tide === "flow") dmg += 2;
        if (hasRelic(run, "flowDmg") && c.tide === "flow") dmg += 1;
        if (fx.statusBonus) dmg += fx.statusBonus * Object.values(t.statuses).filter((v) => v > 0).length;
        damageFoe(run, c, t, dmg);
      }
    }
  }
  if (fx.block) c.block += Math.round(fx.block * up) + (tideMatch && fx.tideBlock ? fx.tideBlock : 0);
  if (fx.blockIntent && target) c.block += target.intent.amount || 6;
  if (fx.draw) drawCards(run, c, fx.draw);
  if (fx.energy) c.energy += fx.energy;
  if (fx.tideEnergy && c.tide === "flow") c.energy += fx.tideEnergy;
  if (fx.heal) run.hp = Math.min(run.maxHp, run.hp + fx.heal);
  if (fx.gold) run.gold += fx.gold;
  if (fx.self) run.hp -= fx.self;
  if (fx.strength) c.strength += fx.strength;
  for (const [key, status] of [["soaked", "Soaked"], ["barnacled", "Barnacled"], ["reef", "Reef"], ["weak", "Weak"], ["vulnerable", "Vulnerable"]]) {
    if (fx[key]) (fx.all ? alive : [target]).forEach((t) => { if (t) t.statuses[status] += fx[key]; });
  }
  if (hasRelic(run, "ebbDraw") && card.tide === "ebb") drawCards(run, c, 1);
  if (hasRelic(run, "thirdDraw") && c.playedThisTurn % 3 === 0) drawCards(run, c, 1);
  (fx.exhaust ? c.exhaust : c.discard).push(inst);
  c.log.push(`Played ${card.name}`);
  checkCombatEnd(run, c);
  return { ok: true, card };
}

export function flipTide(run, c) {
  c.tide = c.tide === "flow" ? "ebb" : "flow";
  c.tideTurns = 0;
  if (c.tide === "ebb" && hasRelic(run, "ebbBlock")) c.block += 3;
  c.log.push(c.tide === "flow" ? "🌊 FLOW tide rises" : "🌙 EBB tide falls");
}

export function endTurn(run) {
  const c = run.combat;
  if (!c || c.over) return;
  const retain = c.hand.some((i) => cardById(i.id).fx.retain);
  if (!retain) { c.discard.push(...c.hand); c.hand = []; }
  for (const foe of c.foes.filter((f) => f.hp > 0)) {
    // status ticks
    const reefDmg = foe.statuses.Reef + (hasRelic(run, "reefBonus") && foe.statuses.Barnacled > 0 ? 2 : 0);
    if (reefDmg) foe.hp -= reefDmg;
    if (foe.statuses.Barnacled > 0) foe.hp -= foe.statuses.Barnacled;
    if (foe.hp <= 0) { foe.hp = 0; run.kills++; continue; }
    const intent = foe.intent;
    if (intent.kind === "attack" || intent.kind === "summon") {
      let dmg = intent.amount;
      if (foe.statuses.Weak > 0) dmg = Math.round(dmg * 0.75);
      const blocked = Math.min(c.block, dmg);
      c.block -= blocked;
      run.hp -= dmg - blocked;
      c.shake = 8;
      c.log.push(`${foe.name} hits for ${dmg - blocked}`);
    } else if (intent.kind === "defend") foe.block += intent.amount;
    else if (intent.kind === "buff") foe.strength += intent.amount;
    else if (intent.kind === "debuff") { c.strength = Math.max(0, c.strength - 1); }
    for (const s of ["Weak", "Vulnerable", "Soaked"]) if (foe.statuses[s] > 0) foe.statuses[s]--;
  }
  if (run.hp <= 0) {
    if (hasRelic(run, "deathSave") && !run.deathSaved) {
      run.hp = 1; run.deathSaved = true; c.log.push("Last Bottle of Rum saves you!");
    } else { run.hp = 0; c.over = true; c.won = false; run.screen = "defeat"; return; }
  }
  c.turn++; run.turns++;
  c.tideTurns++;
  if (c.tideTurns >= 2) flipTide(run, c);
  c.block = hasRelic(run, "turnBlock") ? 4 : 0;
  c.energy = c.maxEnergy + (hasRelic(run, "energyEvery") ? 1 : 0);
  c.playedThisTurn = 0;
  c.foes.forEach((f) => { if (f.hp > 0) f.intent = intentFor(run, f, c.turn); });
  drawCards(run, c, 5);
  checkCombatEnd(run, c);
}

function checkCombatEnd(run, c) {
  if (c.foes.every((f) => f.hp <= 0)) {
    c.over = true; c.won = true;
    const node = c.node;
    let gold = node.kind === "boss" ? 120 : node.kind === "elite" ? 55 : 18 + Math.floor(run.rng() * 18);
    if (hasRelic(run, "goldBonus")) gold = Math.round(gold * 1.25);
    run.gold += gold;
    run.score += gold + node.floor * 10;
    if (hasRelic(run, "healAfter")) run.hp = Math.min(run.maxHp, run.hp + 6);
    if (node.kind === "boss") run.hp = Math.min(run.maxHp, run.hp + 22); // crew patches the hull between acts
    const draftN = hasRelic(run, "draft4") ? 4 : 3;
    const pool = CARDS.filter((x) => x.rarity !== "starter");
    const draft = shuffle(run.rng, pool).slice(0, draftN);
    const relicPool = RELICS.filter((r) => !run.relics.includes(r) && r.rarity !== "starter");
    run.reward = {
      gold, draft, node,
      relic: (node.kind === "elite" || node.kind === "boss") && relicPool.length ? pick(run.rng, relicPool) : null,
      potion: run.rng() < 0.35 ? pick(run.rng, ["Tide Draught", "Coral Tonic", "Storm Phial", "Ironbrew", "Ink Bomb"]) : null,
    };
    run.screen = node.kind === "boss" && node.act === 2 ? "victory" : "reward";
    if (run.screen === "victory") run.score += run.hp * 5 + run.gold;
  }
}

export function draftChoices(run, rarityBias) {
  const pool = CARDS.filter((c) => !rarityBias || c.rarity === rarityBias || c.rarity === "uncommon");
  return shuffle(run.rng, pool).slice(0, 3);
}
export function randomRelic(run) {
  const pool = RELICS.filter((r) => !run.relics.includes(r) && r.rarity !== "starter");
  return pool.length ? pick(run.rng, pool) : null;
}
export function makeShop(run) {
  const cards = shuffle(run.rng, CARDS).slice(0, 5).map((c) => ({
    card: c, price: c.rarity === "rare" ? 150 : c.rarity === "uncommon" ? 95 : 55,
  }));
  const relic = randomRelic(run);
  return { cards, relic, relicPrice: 160, removalPrice: 75, potionPrice: 45 };
}
export function makeEvent(run) {
  const ev = pick(run.rng, EVENTS);
  return { title: ev[0], text: ev[1], choices: ev[2] };
}
export function reachableNodes(run) {
  const map = run.maps[run.act];
  const nextFloor = run.floor + 1;
  if (nextFloor > 14) return [];
  return map[nextFloor].filter((n) => Math.abs(n.lane - run.lane) <= 1 || nextFloor === 14);
}
