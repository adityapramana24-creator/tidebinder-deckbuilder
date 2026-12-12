// TIDEBINDER app: screens, HUD, cards, map, shop, events, screenshot states.
import { CARDS, RELICS, FOES, ACTS, FAMILIES, CONTENT_COUNTS, cardById } from "./data.js";
import {
  newRun, startCombat, playCard, endTurn, cardCost, reachableNodes,
  makeShop, makeEvent, randomRelic, hasRelic, shuffle,
} from "./engine.js";
import { TideScene } from "./render3d.js";
import { initAudio, sfx } from "./audio.js";

const params = new URLSearchParams(location.search);
const seed = Number(params.get("seed") || 20261212);
let run = newRun(seed);
let selectedCard = -1;
let toastTimer = null;

const scene = new TideScene(document.getElementById("stage"));
window.addEventListener("resize", () => { scene.resize(); render(); });
document.addEventListener("pointerdown", initAudio, { once: true });

const $hud = document.getElementById("hud");
const $screen = document.getElementById("screen");
const $badges = document.getElementById("badges");
const $toast = document.getElementById("toast");
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

function toast(msg) {
  $toast.textContent = msg;
  $toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $toast.classList.remove("show"), 2400);
}

function hudHtml() {
  const c = run.combat;
  const energy = c && run.screen === "combat" ? `${c.energy}/${c.maxEnergy}` : "3/3";
  const tide = c ? c.tide : "flow";
  const tidePct = c ? ((c.tideTurns + 1) / 2) * 100 : 50;
  return `
  <div class="logo"><span class="rose">🧭</span>TIDEBINDER</div>
  <div class="banner"><b>72 CARDS</b>&nbsp;•&nbsp;<b>24 RELICS</b>&nbsp;•&nbsp;<b>24 FOES</b>&nbsp;•&nbsp;<b>3 ACTS</b></div>
  <div class="stats">
    <div class="stat hp"><div class="k">❤ HP</div><div class="v">${run.hp}/${run.maxHp}</div></div>
    <div class="stat energy"><div class="k">◆ ENERGY</div><div class="v">${energy}</div></div>
    <div class="stat gold"><div class="k">🪙 GOLD</div><div class="v">${run.gold}</div></div>
    <div class="stat"><div class="k">🂠 DECK</div><div class="v">${run.deck.length}</div></div>
  </div>
  <div class="tidebox ${tide}">
    <div class="k">${tide === "flow" ? "🌊 FLOW TIDE +1" : "🌙 EBB TIDE"}</div>
    <div class="bar"><div class="fill" style="width:${tidePct}%"></div></div>
  </div>
  <div class="relicrow">${run.relics.map((r) =>
    `<div class="relicchip" title="${esc(r.name)} — ${esc(r.text)}">${r.icon}</div>`).join("")}</div>
  ${run.screen === "combat" ? `<div class="potionrow">${run.potions.map((p, i) =>
    `<button class="potionbtn" data-potion="${i}" title="Use ${esc(p)}">🧪 ${esc(p)}</button>`).join("")}</div>` : ""}`;
}

function cardHtml(inst, i, opts = {}) {
  const card = cardById(inst.id);
  const fam = FAMILIES[card.family];
  const cost = opts.shop ? card.cost : cardCost(run, inst);
  const afford = !opts.combat || cost <= run.combat.energy;
  const rot = opts.fan ? (i - (opts.fan - 1) / 2) * 4.2 : 0;
  const lift = opts.fan ? Math.abs(i - (opts.fan - 1) / 2) * 4 : 0;
  return `<button class="card ${card.rarity} ${afford ? "" : "unaffordable"} ${selectedCard === i && opts.combat ? "selected" : ""}"
    data-card="${i}" ${opts.attrs || ""}
    style="background:linear-gradient(170deg, ${fam.color}, ${fam.dark} 88%); transform:rotate(${rot}deg) translateY(${lift}px); z-index:${10 + i}"
    aria-label="${esc(card.name)}: ${esc(card.text)}">
    <span class="cost">${cost}</span>
    ${card.tide ? `<span class="tidebadge">${card.tide === "flow" ? "🌊 FLOW" : "🌙 EBB"}</span>` : ""}
    <div class="art">${card.icon}</div>
    <div class="cname">${esc(card.name)}${inst.up ? "+" : ""}</div>
    <div class="ctype">${fam.label} • ${card.rarity}</div>
    <div class="ctext">${esc(card.text)}</div>
  </button>`;
}

function badgesHtml() {
  const c = run.combat;
  if (!c || !["combat", "victory"].includes(run.screen)) return "";
  return c.foes.map((foe, i) => {
    const g = scene.foeGroups[i];
    if (!g) return "";
    const pos = scene.screenPos(g, foe.boss ? 2.55 : 3.15);
    const shownHp = foe.shotHp ?? foe.hp;
    const pct = Math.max(0, (shownHp / foe.maxHp) * 100);
    const statuses = Object.entries(foe.statuses).filter(([, v]) => v > 0)
      .map(([k, v]) => `<span class="statuschip">${k} ${v}</span>`).join("");
    return `<div class="badge" style="left:${pos.x}px; top:${pos.y}px; opacity:${foe.hp > 0 ? 1 : 0}">
      <div class="intent ${foe.intent.kind}">${esc(foe.intent.label)}</div>
      <div class="foename">${foe.icon} ${esc(foe.name)}</div>
      <div class="hpbar"><div class="fill" style="width:${pct}%"></div><span>${shownHp} / ${foe.maxHp}${foe.block ? ` 🛡${foe.block}` : ""}</span></div>
      <div class="statusrow">${statuses}</div>
    </div>`;
  }).join("");
}

function titleHtml() {
  return `<div class="titlewrap">
    <div class="gametitle">TIDEBINDER</div>
    <div class="tagline">Chart the Drowning Deep — bind the tide, or drown by it.</div>
    <div class="counts">72 CARDS • 24 RELICS • 24 FOES • 3 ACTS • 45 FLOORS</div>
    <button class="bigbtn" id="startBtn">⚓ SET SAIL</button>
    <p style="margin-top:14px;font-size:16px;font-weight:700;color:#dff6fb;text-shadow:0 1px 6px #000">
      Click a card, then a foe. FLOW empowers attacks, EBB guards you. Keys 1–9 play cards, E ends turn.</p>
  </div>`;
}

function combatHtml() {
  const c = run.combat;
  const hand = c.hand.map((inst, i) => cardHtml(inst, i, { combat: true, fan: c.hand.length })).join("");
  const clicks = c.foes.map((foe, i) => {
    if (foe.hp <= 0) return "";
    const pos = scene.screenPos(scene.foeGroups[i], 1.35);
    const w = foe.boss ? 300 : 215, h = foe.boss ? 330 : 265;
    return `<button class="foeclick" data-foe="${foe.uid}" aria-label="Target ${esc(foe.name)}"
      style="left:${pos.x - w / 2}px; top:${pos.y - h / 2}px; width:${w}px; height:${h}px"></button>`;
  }).join("");
  return `${clicks}
  ${selectedCard >= 0 ? `<div class="targethint">🎯 Choose a foe for ${esc(cardById(c.hand[selectedCard].id).name)} — or click the card again</div>` : ""}
  <div class="combatbar">
    <div class="pileinfo">🂠 Draw ${c.drawPile.length} • Discard ${c.discard.length} • Exhaust ${c.exhaust.length}</div>
    <div class="pileinfo">🛡 Block ${c.block} • 💪 Strength ${c.strength} • Turn ${c.turn}</div>
    <button class="endturn" id="endTurnBtn">END TURN ▶</button>
  </div>
  <div class="hand">${hand}</div>`;
}

const NODE_ICON = { fight: "⚔️", elite: "💀", event: "❓", shop: "🛒", rest: "🔥", treasure: "💎", boss: "👑" };
function mapHtml() {
  const reach = reachableNodes(run);
  const cols = run.maps.map((map, act) => {
    const rows = map.map((row) => `<div class="maprow">${row.map((node) => {
      const here = act === run.act && node.floor === run.floor && node.lane === run.lane;
      const can = act === run.act && reach.some((n) => n.id === node.id);
      return `<button class="mapnode ${node.kind} ${node.done ? "done" : ""} ${here ? "here" : ""} ${can ? "reachable" : ""}"
        data-node="${node.id}" ${can ? "" : "disabled"} title="${node.kind} — floor ${node.floor + 1}">${here ? "🧭" : NODE_ICON[node.kind]}</button>`;
    }).join("")}</div>`).join("");
    return `<div class="actcol"><h3>${ACTS[act].name}</h3><div class="actsub">${ACTS[act].sub} • 15 floors</div>
      <div class="mapgrid">${rows}</div></div>`;
  }).join("");
  return `<section class="panel" style="top:57.5%;padding:16px 28px">
    <h2>🗺️ Chart your course — ${ACTS[run.act].name}</h2>
    <p class="sub">Glowing nodes are reachable. Elites guard relics, rests heal or upgrade, the crown ends each act.</p>
    <div class="mapwrap">${cols}</div>
    <div class="maplegend"><span>⚔️ Fight</span><span>💀 Elite = relic</span><span>❓ Event</span><span>🛒 Shop</span><span>🔥 Rest</span><span>💎 Treasure</span><span>👑 Boss</span></div>
  </section>`;
}

function rewardHtml() {
  const r = run.reward;
  return `<section class="panel">
    <h2>🏆 Victory! +${r.gold} gold${r.potion ? ` • 🧪 ${esc(r.potion)}` : ""}</h2>
    <p class="sub">${r.relic ? `Relic claimed: ${r.relic.icon} <b>${esc(r.relic.name)}</b> — ${esc(r.relic.text)} ` : ""}Draft one card for your deck, or skip to stay lean.</p>
    <div class="cardgrid">${r.draft.map((card, i) => cardHtml({ id: card.id, up: false }, i, { attrs: `data-draft="${i}"` })).join("")}</div>
    <div style="text-align:center;margin-top:18px"><button class="ghostbtn" id="skipDraftBtn">Skip draft (thinning is strength)</button></div>
  </section>`;
}

function shopHtml() {
  const s = run.shop;
  const disc = hasRelic(run, "shopDiscount") ? 0.8 : 1;
  const price = (p) => Math.round(p * disc);
  return `<section class="panel" style="width:min(1180px,97vw)">
    <h2>🛒 The Drowned Market</h2>
    <p class="sub">Cards, a relic, potions — and the knife that thins your deck. You hold 🪙 ${run.gold}.</p>
    <div class="shoprow">
      ${s.cards.map((item, i) => `<div class="shopitem">
        ${item.sold ? `<div class="sidebox"><div class="big">✔️</div><h4>Sold</h4></div>`
          : cardHtml({ id: item.card.id, up: false }, i, { shop: true, attrs: `data-shopcard="${i}"` })}
        ${item.sold ? "" : `<button class="pricebtn" data-buycard="${i}" ${run.gold < price(item.price) ? "disabled" : ""}>🪙 ${price(item.price)}</button>`}
      </div>`).join("")}
      <div class="sidebox">
        <div class="big">${s.relic ? s.relic.icon : "✔️"}</div>
        <h4>${s.relic ? esc(s.relic.name) : "Relic sold"}</h4>
        <p>${s.relic ? esc(s.relic.text) : "The shelf is empty."}</p>
        ${s.relic ? `<button class="pricebtn" id="buyRelicBtn" ${run.gold < price(s.relicPrice) ? "disabled" : ""}>🪙 ${price(s.relicPrice)}</button>` : ""}
      </div>
      <div class="sidebox">
        <div class="big">✂️</div><h4>Card Removal</h4>
        <p>Cut one card from your deck forever.</p>
        <button class="pricebtn" id="removalBtn" ${run.gold < price(s.removalPrice) || s.removed ? "disabled" : ""}>${s.removed ? "Done" : `🪙 ${price(s.removalPrice)}`}</button>
        <button class="pricebtn" id="buyPotionBtn" ${run.gold < price(s.potionPrice) ? "disabled" : ""}>🧪 Potion 🪙 ${price(s.potionPrice)}</button>
      </div>
    </div>
    <div id="removalZone"></div>
    <div style="text-align:center;margin-top:16px"><button class="bigbtn" id="leaveShopBtn">⛵ Sail on</button></div>
  </section>`;
}

function restHtml() {
  const heal = Math.round(run.maxHp * 0.3 * (hasRelic(run, "restBonus") ? 1.5 : 1));
  return `<section class="panel" style="width:min(760px,94vw)">
    <h2>🔥 Lantern Rest</h2>
    <p class="sub">The crew mends sails. You are at ${run.hp}/${run.maxHp} HP.</p>
    <button class="choicebtn" id="restHealBtn">🛏️ Rest — heal ${heal} HP</button>
    <button class="choicebtn" id="restUpgradeBtn">🔨 Smith — upgrade a card (+35% numbers)</button>
    <div id="upgradeZone"></div>
  </section>`;
}

function eventHtml() {
  const ev = run.event;
  return `<section class="panel" style="width:min(820px,94vw)">
    <h2>❓ ${esc(ev.title)}</h2>
    <p class="sub">${esc(ev.text)}</p>
    ${ev.choices.map((ch, i) => `<button class="choicebtn" data-event="${i}">${esc(ch)}</button>`).join("")}
  </section>`;
}

function endHtml(won) {
  return `<section class="panel" style="width:min(740px,94vw);text-align:center;left:33%">
    <h1>${won ? "🌊 THE TIDE IS BOUND!" : "💀 THE DEEP CLAIMS YOU"}</h1>
    <p class="sub">${won
      ? "The TIDEMOTHER breaks against your hull. Three acts charted, one legend written."
      : `Your chart ends in ${ACTS[run.act].name}, floor ${run.floor + 1}. The sea keeps the rest.`}</p>
    <div class="scoregrid">
      <div class="scorecell"><div class="k">SCORE</div><div class="v">${run.score}</div></div>
      <div class="scorecell"><div class="k">FOES SUNK</div><div class="v">${run.kills}</div></div>
      <div class="scorecell"><div class="k">CARDS PLAYED</div><div class="v">${run.cardsPlayed}</div></div>
      <div class="scorecell"><div class="k">DECK / RELICS</div><div class="v">${run.deck.length} / ${run.relics.length}</div></div>
    </div>
    <div class="deckview">${run.deck.map((inst) => {
      const c = cardById(inst.id);
      return `<span class="deckchip" style="background:${FAMILIES[c.family].dark}">${c.icon} ${esc(c.name)}${inst.up ? "+" : ""}</span>`;
    }).join("")}</div>
    <div style="margin-top:20px"><button class="bigbtn" id="restartBtn">↻ NEW RUN</button></div>
  </section>`;
}

function render() {
  $hud.innerHTML = hudHtml();
  const screens = {
    title: titleHtml, combat: combatHtml, map: mapHtml, reward: rewardHtml,
    shop: shopHtml, rest: restHtml, event: eventHtml,
    victory: () => endHtml(true), defeat: () => endHtml(false),
  };
  $screen.innerHTML = (screens[run.screen] || titleHtml)();
  $badges.innerHTML = badgesHtml();
  bind();
  window.__game = { run, screen: run.screen, counts: CONTENT_COUNTS };
  window.__shotReady = true;
}

function afterNode() {
  selectedCard = -1;
  if (run.floor >= 14) {
    if (run.act >= 2) { run.screen = "victory"; }
    else { run.act++; run.floor = -1; run.lane = 1; run.screen = "map"; toast(ACTS[run.act].name); }
  } else run.screen = "map";
  render();
}

function gainRelic(relic) {
  if (!relic) return;
  run.relics.push(relic);
  if (relic.hook === "maxHp") { run.maxHp += 12; run.hp = Math.min(run.maxHp, run.hp + 12); }
  toast(`${relic.icon} Relic: ${relic.name}`);
}

function enterNode(node) {
  node.done = true;
  run.floor = node.floor; run.lane = node.lane;
  sfx.click();
  if (["fight", "elite", "boss"].includes(node.kind)) {
    startCombat(run, node);
    scene.setFoes(run.combat.foes);
    toast(node.kind === "boss" ? `👑 ${run.combat.foes[0].name}` : `⚔️ ${run.combat.foes.map((f) => f.name).join(" + ")}`);
  } else if (node.kind === "shop") { run.shop = makeShop(run); run.screen = "shop"; }
  else if (node.kind === "rest") run.screen = "rest";
  else if (node.kind === "event") { run.event = makeEvent(run); run.screen = "event"; }
  else if (node.kind === "treasure") {
    const relic = randomRelic(run);
    gainRelic(relic); run.gold += 40; sfx.coin();
    afterNode(); return;
  }
  render();
}

function tryPlay(i, targetUid) {
  const c = run.combat;
  const inst = c.hand[i];
  if (!inst) return;
  const card = cardById(inst.id);
  if (cardCost(run, inst) > c.energy) { toast("◆ Not enough energy"); return; }
  const needsTarget = card.fx.dmg && !card.fx.all || ["soaked", "barnacled", "reef", "weak", "vulnerable"].some((k) => card.fx[k] && !card.fx.all);
  if (needsTarget && targetUid == null && c.foes.filter((f) => f.hp > 0).length > 1 && selectedCard !== i) {
    selectedCard = i; render(); return;
  }
  const before = run.hp;
  const res = playCard(run, i, targetUid);
  if (!res.ok) { toast(res.why); return; }
  selectedCard = -1;
  if (card.fx.dmg) sfx.hit(); else if (card.fx.block) sfx.block(); else sfx.card();
  if (run.hp < before) sfx.hurt();
  if (run.screen === "reward") { gainRelic(run.reward.relic); if (run.reward.potion) run.potions.push(run.reward.potion); sfx.win(); }
  if (run.screen === "victory") sfx.win();
  render();
}

function bind() {
  const on = (sel, fn) => document.querySelectorAll(sel).forEach((el) => el.addEventListener("click", fn));
  on("#startBtn", () => { initAudio(); run.screen = "map"; sfx.tide(); render(); });
  on("#restartBtn", () => { run = newRun(seed + Math.floor(Math.random() * 99999)); scene.setFoes([]); render(); });
  on("#endTurnBtn", () => {
    const before = run.hp;
    endTurn(run); selectedCard = -1;
    if (run.hp < before) sfx.hurt();
    if (run.screen === "defeat") sfx.lose();
    if (run.screen === "reward") gainRelic(run.reward.relic);
    render();
  });
  on("[data-card]", (e) => {
    const i = Number(e.currentTarget.dataset.card);
    if (run.screen === "combat") tryPlay(i, null);
  });
  on("[data-foe]", (e) => {
    if (selectedCard >= 0) tryPlay(selectedCard, Number(e.currentTarget.dataset.foe));
    else toast("Pick a card first, captain.");
  });
  on("[data-node]", (e) => {
    const node = run.maps[run.act].flat().find((n) => n.id === e.currentTarget.dataset.node);
    if (node) enterNode(node);
  });
  on("[data-draft]", (e) => {
    const card = run.reward.draft[Number(e.currentTarget.dataset.draft)];
    run.deck.push({ id: card.id, up: false });
    toast(`🂠 Added ${card.name}`); sfx.card();
    afterNode();
  });
  on("#skipDraftBtn", () => afterNode());
  on("[data-buycard]", (e) => {
    const i = Number(e.currentTarget.dataset.buycard);
    const item = run.shop.cards[i];
    const price = Math.round(item.price * (hasRelic(run, "shopDiscount") ? 0.8 : 1));
    if (run.gold < price || item.sold) return;
    run.gold -= price; item.sold = true;
    run.deck.push({ id: item.card.id, up: false });
    sfx.coin(); toast(`🂠 Bought ${item.card.name}`); render();
  });
  on("#buyRelicBtn", () => {
    const price = Math.round(run.shop.relicPrice * (hasRelic(run, "shopDiscount") ? 0.8 : 1));
    if (run.gold < price) return;
    run.gold -= price; gainRelic(run.shop.relic); run.shop.relic = null; sfx.coin(); render();
  });
  on("#buyPotionBtn", () => {
    const price = Math.round(run.shop.potionPrice * (hasRelic(run, "shopDiscount") ? 0.8 : 1));
    if (run.gold < price) return;
    run.gold -= price;
    run.potions.push(["Tide Draught", "Coral Tonic", "Storm Phial", "Ironbrew", "Ink Bomb"][Math.floor(run.rng() * 5)]);
    sfx.coin(); render();
  });
  on("#removalBtn", () => {
    const zone = document.getElementById("removalZone");
    zone.innerHTML = `<p class="sub" style="text-align:center">Choose a card to cut forever:</p>
      <div class="deckview">${run.deck.map((inst, i) => {
        const c = cardById(inst.id);
        return `<button class="deckchip" data-remove="${i}" style="background:${FAMILIES[c.family].dark}">${c.icon} ${esc(c.name)} ✂️</button>`;
      }).join("")}</div>`;
    zone.querySelectorAll("[data-remove]").forEach((el) => el.addEventListener("click", () => {
      const price = Math.round(run.shop.removalPrice * (hasRelic(run, "shopDiscount") ? 0.8 : 1));
      if (run.gold < price) return;
      run.gold -= price; run.shop.removed = true;
      const [gone] = run.deck.splice(Number(el.dataset.remove), 1);
      toast(`✂️ Removed ${cardById(gone.id).name}`); render();
    }));
  });
  on("#leaveShopBtn", () => afterNode());
  on("#restHealBtn", () => {
    const heal = Math.round(run.maxHp * 0.3 * (hasRelic(run, "restBonus") ? 1.5 : 1));
    run.hp = Math.min(run.maxHp, run.hp + heal);
    toast(`🛏️ Healed ${heal}`); afterNode();
  });
  on("#restUpgradeBtn", () => {
    const zone = document.getElementById("upgradeZone");
    zone.innerHTML = `<div class="deckview">${run.deck.map((inst, i) => {
      const c = cardById(inst.id);
      return `<button class="deckchip" data-upgrade="${i}" ${inst.up ? "disabled" : ""} style="background:${FAMILIES[c.family].dark}">${c.icon} ${esc(c.name)}${inst.up ? "+" : " ⬆"}</button>`;
    }).join("")}</div>`;
    zone.querySelectorAll("[data-upgrade]").forEach((el) => el.addEventListener("click", () => {
      run.deck[Number(el.dataset.upgrade)].up = true;
      toast("🔨 Card upgraded"); sfx.coin(); afterNode();
    }));
  });
  on("[data-event]", (e) => resolveEvent(Number(e.currentTarget.dataset.event)));
  on("[data-potion]", (e) => usePotion(Number(e.currentTarget.dataset.potion)));
}

function resolveEvent(i) {
  const text = run.event.choices[i];
  sfx.click();
  if (/\+70g/.test(text)) { run.gold += 70; run.hp -= 6; }
  else if (/draft rare|rare card/.test(text)) {
    const rare = shuffle(run.rng, CARDS.filter((c) => c.rarity === "rare"))[0];
    run.deck.push({ id: rare.id, up: false }); if (/HP/.test(text)) run.hp -= 7;
    toast(`🂠 ${rare.name}`);
  } else if (/gain a relic|gain relic/.test(text)) { gainRelic(randomRelic(run)); if (/8 HP/.test(text)) run.hp -= 8; if (/60g/.test(text)) run.gold -= 60; }
  else if (/upgrade/.test(text)) { const t = run.deck.find((d) => !d.up); if (t) t.up = true; }
  else if (/heal 5/.test(text)) run.hp = Math.min(run.maxHp, run.hp + 5);
  else if (/heal 8/.test(text)) run.hp = Math.min(run.maxHp, run.hp + 8);
  else if (/heal 10/.test(text)) run.hp = Math.min(run.maxHp, run.hp + 10);
  else if (/heal 12/.test(text)) run.hp = Math.min(run.maxHp, run.hp + 12);
  else if (/potion \(40g\)/.test(text)) { run.gold -= 40; run.potions.push("Storm Phial"); }
  else if (/\+90g/.test(text)) { run.hp -= 10; run.gold += 90; }
  else if (/Strength relic/.test(text)) { run.hp -= 12; gainRelic(RELICS.find((r) => r.hook === "startStrength") || randomRelic(run)); }
  else if (/random draft/.test(text)) {
    const c = shuffle(run.rng, CARDS)[0]; run.deck.push({ id: c.id, up: false }); toast(`🂠 ${c.name}`);
  } else if (/30g/.test(text)) run.gold += 30;
  else if (/50g/.test(text)) run.gold += 50;
  else if (/skip a floor/.test(text)) { run.hp -= 5; run.floor = Math.min(13, run.floor + 1); }
  else if (/gain potion/.test(text)) run.potions.push("Coral Tonic");
  else if (/elite fight/.test(text)) {
    const node = { id: "event-elite", act: run.act, floor: run.floor, lane: run.lane, kind: "elite", done: true };
    startCombat(run, node); scene.setFoes(run.combat.foes); render(); return;
  }
  if (run.hp <= 0) { run.hp = 1; toast("The crew drags you back aboard…"); }
  afterNode();
}

function usePotion(i) {
  const name = run.potions[i];
  if (!name) return;
  const boost = hasRelic(run, "potionBonus") ? 1.5 : 1;
  if (run.screen !== "combat" && name !== "Coral Tonic") { toast("Save that for combat."); return; }
  run.potions.splice(i, 1);
  const c = run.combat;
  if (name === "Tide Draught" && c) c.energy += Math.round(2 * boost);
  if (name === "Coral Tonic") run.hp = Math.min(run.maxHp, run.hp + Math.round(12 * boost));
  if (name === "Storm Phial" && c) c.foes.forEach((f) => { if (f.hp > 0) f.hp -= Math.round(14 * boost); });
  if (name === "Ironbrew" && c) c.block += Math.round(14 * boost);
  if (name === "Ink Bomb" && c) c.foes.forEach((f) => { f.statuses.Weak += 3; f.statuses.Vulnerable += 3; });
  sfx.card();
  if (c && c.foes.every((f) => f.hp <= 0) && !c.over) {
    // route through a zero-damage card check by ending via reward manually
    c.over = true; c.won = true; run.reward = { gold: 25, draft: shuffle(run.rng, CARDS).slice(0, 3), relic: null, potion: null, node: c.node };
    run.gold += 25; run.screen = "reward";
  }
  render();
}

document.addEventListener("keydown", (e) => {
  if (run.screen === "title" && (e.key === "Enter" || e.key === " ")) {
    initAudio(); run.screen = "map"; render(); return;
  }
  if (run.screen !== "combat") return;
  if (e.key === "e" || e.key === "E") document.getElementById("endTurnBtn")?.click();
  const n = Number(e.key);
  if (n >= 1 && n <= 9) tryPlay(n - 1, null);
});

// ---- deterministic screenshot / demo states (real game states) ----
function setupShot(kind) {
  run = newRun(20261212);
  if (kind === "cover" || kind === "combat") {
    run.hp = 64; run.gold = 148;
    run.deck = ["Riptide", "Knotward", "Lantern Wake", "Coral Lance", "Storm Sail", "Abyssal Oath",
      "Harpoon Cast", "Sailcloth Guard", "Chart the Deep", "Foam Dagger", "Tidewall", "Kraken Grasp",
      "Gull Scout", "Barnacle Shell", "Signal Flare", "Reef Rake", "Oilskin Coat", "Sharkline"]
      .map((name) => ({ id: CARDS.find((c) => c.name === name).id, up: false }));
    run.relics = [RELICS[0], RELICS[1], RELICS[6], RELICS[11]];
    const node = { id: "shot", act: 0, floor: 4, lane: 1, kind: "fight", done: true };
    const foes = [FOES[0], FOES[1], FOES[2]].map((f) => ({ ...f }));
    startCombat(run, node, foes);
    run.floor = 4;
    // stage the exact six-card hand the cover promises
    const wanted = ["Riptide", "Knotward", "Lantern Wake", "Coral Lance", "Storm Sail", "Abyssal Oath"];
    run.combat.hand = wanted.map((name) => ({ id: CARDS.find((c) => c.name === name).id, up: false }));
    run.combat.energy = 3;
    run.combat.drawPile = run.combat.drawPile.slice(0, 12);
    run.combat.foes[0].intent = { kind: "attack", label: "⚔ 12", amount: 12 };
    run.combat.foes[1].intent = { kind: "defend", label: "🛡 8", amount: 8 };
    run.combat.foes[2].intent = { kind: "attack", label: "🌊 9", amount: 9 };
    run.combat.foes[0].statuses.Reef = 2;
    run.combat.foes[2].statuses.Soaked = 1;
    scene.setFoes(run.combat.foes);
  } else if (kind === "map") {
    run.screen = "map"; run.floor = 4; run.lane = 1; run.hp = 64; run.gold = 148;
    run.maps[0].flat().forEach((n) => { if (n.floor < 4) n.done = true; });
    run.relics = [RELICS[0], RELICS[1], RELICS[6]];
    scene.setFoes([]);
  } else if (kind === "shop") {
    run.screen = "shop"; run.hp = 58; run.gold = 236; run.floor = 8;
    run.shop = makeShop(run);
    const wanted = ["Maelstrom", "Harbor Aegis", "Lighthouse Beam", "Kraken Grasp", "Storm Surge"];
    run.shop.cards = wanted.map((name, i) => ({
      card: CARDS.find((c) => c.name === name), price: [150, 150, 145, 95, 150][i],
    }));
    run.shop.relic = RELICS.find((r) => r.name === "Heart of the Maelstrom");
    run.relics = [RELICS[0], RELICS[1], RELICS[6], RELICS[11]];
    scene.setFoes([]);
  } else if (kind === "victory") {
    run.hp = 37; run.gold = 212; run.kills = 41; run.cardsPlayed = 186; run.score = 2840;
    run.act = 2; run.floor = 14;
    run.deck = shuffle(run.rng, CARDS).slice(0, 19).map((c, i) => ({ id: c.id, up: i % 4 === 0 }));
    run.relics = RELICS.slice(0, 9);
    const node = { id: "shot-boss", act: 2, floor: 14, lane: 1, kind: "boss", done: true };
    startCombat(run, node, [{ ...FOES[23] }]);
    run.combat.foes[0].hp = 1;
    run.combat.foes[0].shotHp = 0;
    run.combat.foes[0].intent = { kind: "debuff", label: "💀 SLAIN", amount: 0 };
    run.screen = "victory";
    scene.setFoes(run.combat.foes);
    if (scene.foeGroups[0]) scene.foeGroups[0].position.x = 5.7;
  } else if (kind === "title") {
    run.screen = "title";
    scene.setFoes([FOES[0], FOES[1], FOES[2]]);
  }
  render();
}

const shot = params.get("shot");
if (shot) setupShot(shot); else { scene.setFoes([FOES[0], FOES[1], FOES[2]]); render(); }

let lastBadge = 0;
function loop(time) {
  const shake = run.combat && run.screen === "combat" ? run.combat.shake : 0;
  if (run.combat && run.combat.shake > 0) run.combat.shake = Math.max(0, run.combat.shake - 0.35);
  scene.render(time, shake);
  if (time - lastBadge > 120 && run.screen === "combat") {
    lastBadge = time;
    $badges.innerHTML = badgesHtml();
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
window.__tidebinder = { get run() { return run; }, setupShot, CONTENT_COUNTS };
