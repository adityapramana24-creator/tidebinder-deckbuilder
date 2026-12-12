// TIDEBINDER 3D stage: ship deck, moonlit sea, captain and sea monsters.
// All geometry is procedural three.js primitives; no external assets.
const T = window.THREE;

function mat(color, opts = {}) {
  return new T.MeshStandardMaterial({ color, roughness: 0.75, metalness: 0.08, ...opts });
}
function mesh(geo, color, x = 0, y = 0, z = 0, opts) {
  const m = new T.Mesh(geo, mat(color, opts));
  m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}
const box = (w, h, d, c, x, y, z, o) => mesh(new T.BoxGeometry(w, h, d), c, x, y, z, o);
const sph = (r, c, x, y, z, o) => mesh(new T.SphereGeometry(r, 20, 16), c, x, y, z, o);
const cone = (r, h, c, x, y, z, o) => mesh(new T.ConeGeometry(r, h, 14), c, x, y, z, o);
const cyl = (r1, r2, h, c, x, y, z, o) => mesh(new T.CylinderGeometry(r1, r2, h, 14), c, x, y, z, o);

function buildCaptain() {
  const g = new T.Group();
  const cloak = cone(0.85, 2.2, 0x14424e, 0, 1.1, 0); g.add(cloak);
  const chest = sph(0.52, 0x1d5a68, 0, 1.75, 0.12); chest.scale.set(1, 1.15, 0.8); g.add(chest);
  g.add(sph(0.34, 0xe8b48c, 0, 2.42, 0.1)); // head
  const hood = cone(0.48, 0.95, 0x0d2f3a, 0, 2.72, -0.05); hood.rotation.x = -0.25; g.add(hood);
  g.add(box(0.62, 0.14, 0.1, 0x2a1c10, 0, 2.28, 0.38)); // beard shadow
  const belt = mesh(new T.TorusGeometry(0.5, 0.09, 10, 24), 0x8a5a2b, 0, 1.25, 0.05);
  belt.rotation.x = Math.PI / 2; g.add(belt);
  g.add(box(0.22, 0.22, 0.08, 0xf2b63c, 0, 1.25, 0.52, { emissive: 0x664400 }));
  const armL = cyl(0.13, 0.16, 1.05, 0x14424e, -0.62, 1.65, 0.15); armL.rotation.z = 0.5; g.add(armL);
  const armR = cyl(0.13, 0.16, 1.15, 0x1d5a68, 0.78, 1.85, 0.35);
  armR.rotation.z = -1.15; armR.rotation.x = -0.4; g.add(armR);
  // glowing compass in raised hand — the memorable element
  const compass = new T.Group();
  const ring = mesh(new T.TorusGeometry(0.34, 0.07, 12, 32), 0xf2b63c, 0, 0, 0, { emissive: 0x775500, metalness: 0.7 });
  const face = cyl(0.3, 0.3, 0.05, 0x9ff3ff, 0, 0, 0, { emissive: 0x1e7d8c });
  face.rotation.x = Math.PI / 2;
  const needle = cone(0.07, 0.42, 0xe4572e, 0, 0.05, 0.06, { emissive: 0x661100 });
  compass.add(ring, face, needle);
  compass.position.set(1.35, 2.15, 0.55);
  g.add(compass);
  g.userData.compass = compass;
  const light = new T.PointLight(0x66e8ff, 2.2, 7);
  light.position.set(1.35, 2.2, 0.8); g.add(light);
  g.add(box(0.3, 0.18, 0.55, 0x2a1c10, -0.3, 0.09, 0.15));
  g.add(box(0.3, 0.18, 0.55, 0x2a1c10, 0.3, 0.09, 0.15));
  const scarf = mesh(new T.TorusGeometry(0.36, 0.11, 10, 22), 0xe4572e, 0, 2.12, 0.1);
  scarf.rotation.x = Math.PI / 2.3; g.add(scarf);
  return g;
}

function eyes(g, y, z, spread = 0.22, color = 0xffffff) {
  for (const s of [-1, 1]) {
    g.add(sph(0.11, color, s * spread, y, z, { emissive: 0x333333 }));
    g.add(sph(0.055, 0x101418, s * spread, y, z + 0.09));
  }
}
function teeth(g, y, z, n = 5, w = 0.5) {
  for (let i = 0; i < n; i++) {
    const t = cone(0.05, 0.18, 0xf5efdd, -w / 2 + (w / (n - 1)) * i, y, z);
    t.rotation.x = Math.PI; g.add(t);
  }
}

function buildFoe(foe) {
  const g = new T.Group();
  const c = new T.Color(foe.color).getHex();
  const dark = new T.Color(foe.color).multiplyScalar(0.55).getHex();
  const s = foe.boss ? 1.55 : 1;
  if (foe.shape === "crab" || foe.shape === "mother") {
    const body = sph(0.85, c, 0, 0.95, 0); body.scale.set(1.25, 0.8, 0.95); g.add(body);
    for (const sd of [-1, 1]) {
      g.add(sph(0.42, c, sd * 1.15, 0.75, 0.45));
      const pincer = cone(0.22, 0.6, dark, sd * 1.3, 0.95, 0.75); pincer.rotation.x = 1.1; g.add(pincer);
      for (let i = 0; i < 3; i++) {
        const leg = cyl(0.06, 0.04, 1.1, dark, sd * (0.9 + i * 0.18), 0.4, -0.3 + i * 0.3);
        leg.rotation.z = sd * 0.9; g.add(leg);
      }
      g.add(cone(0.16, 0.7, 0xff7f6b, sd * 0.45, 1.75, -0.2));
      g.add(cone(0.12, 0.5, 0xffa08a, sd * 0.75, 1.6, 0.1));
    }
    eyes(g, 1.25, 0.72, 0.3, 0xffe9a8); teeth(g, 0.82, 0.78, 6, 0.7);
  } else if (foe.shape === "jelly" || foe.shape === "wraith" || foe.shape === "choir") {
    const dome = sph(0.8, c, 0, 1.7, 0, { transparent: true, opacity: 0.82, emissive: dark });
    dome.scale.set(1, 0.85, 1); g.add(dome);
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      const tent = cyl(0.05, 0.02, 1.5, c, Math.cos(a) * 0.55, 0.75, Math.sin(a) * 0.55,
        { transparent: true, opacity: 0.75, emissive: dark });
      tent.rotation.z = Math.cos(a) * 0.25; g.add(tent);
    }
    for (let i = 0; i < 5; i++) g.add(sph(0.09, 0xd8fbff, -0.4 + i * 0.2, 1.95 + Math.sin(i) * 0.15, 0.62, { emissive: 0x2a7d8c }));
    eyes(g, 1.65, 0.72, 0.26);
  } else if (["eel", "serpent", "leviathan", "stareel", "tidemother"].includes(foe.shape)) {
    for (let i = 0; i < 6; i++) {
      const seg = sph(0.52 - i * 0.05, i % 2 ? dark : c, -i * 0.55, 0.55 + Math.sin(i * 1.2) * 0.45 + i * 0.16, -i * 0.12);
      g.add(seg);
    }
    const head = sph(0.55, c, 0.55, 1.75, 0.15); head.scale.set(1.25, 0.85, 0.9); g.add(head);
    const jaw = box(0.75, 0.16, 0.5, dark, 0.85, 1.42, 0.15); jaw.rotation.z = -0.25; g.add(jaw);
    teeth(g, 1.55, 0.45, 5, 0.55);
    eyes(g, 1.95, 0.55, 0.28, 0xffe9a8);
    const fin = cone(0.4, 0.9, 0x37e0c8, 0.2, 2.35, 0, { emissive: 0x0d4d57 });
    fin.scale.z = 0.25; g.add(fin);
    for (let i = 0; i < 4; i++) g.add(cone(0.14, 0.5, 0x37e0c8, -0.6 - i * 0.55, 1.25 + i * 0.18, -0.1));
  } else if (foe.shape === "squid" || foe.shape === "kelp") {
    const head = cone(0.65, 1.7, c, 0, 1.9, 0); g.add(head);
    g.add(sph(0.55, c, 0, 1.15, 0));
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const tent = cyl(0.09, 0.03, 1.4, dark, Math.cos(a) * 0.5, 0.5, Math.sin(a) * 0.5);
      tent.rotation.z = Math.cos(a) * 0.45; tent.rotation.x = -Math.sin(a) * 0.45; g.add(tent);
    }
    eyes(g, 1.35, 0.48, 0.24, 0xffe9a8);
  } else if (["captain", "admiral", "sailor", "witch", "siren"].includes(foe.shape)) {
    g.add(cone(0.75, 2.0, dark, 0, 1.0, 0));
    g.add(sph(0.46, c, 0, 1.8, 0.08));
    g.add(sph(0.32, 0xd8e6dd, 0, 2.35, 0.08));
    const hat = cyl(0.55, 0.62, 0.16, 0x1a1a22, 0, 2.62, 0.05); g.add(hat);
    g.add(cone(0.34, 0.55, 0x1a1a22, 0, 2.9, 0.05));
    g.add(sph(0.12, 0xf2b63c, 0, 2.66, 0.55, { emissive: 0x664400 }));
    const arm = cyl(0.11, 0.13, 1.1, dark, 0.72, 1.7, 0.2); arm.rotation.z = -0.9; g.add(arm);
    const blade = box(0.07, 1.0, 0.16, 0xc9d6dd, 1.25, 1.55, 0.3, { metalness: 0.8 });
    blade.rotation.z = 0.7; g.add(blade);
    eyes(g, 2.42, 0.36, 0.15, 0xffd76b);
    teeth(g, 2.2, 0.38, 4, 0.3);
  } else {
    // golem / nautilus / urchin / rat / gull / monkey / angler / generic beast
    const body = sph(0.8, c, 0, 1.05, 0); body.scale.set(1.05, 1.1, 0.95); g.add(body);
    g.add(sph(0.48, dark, 0, 2.0, 0.18));
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const spike = cone(0.13, 0.75, foe.shape === "golem" ? 0xff7f6b : dark,
        Math.cos(a) * 0.75, 1.35 + Math.sin(a) * 0.55, Math.sin(a) * 0.4 - 0.2);
      spike.rotation.z = -Math.cos(a) * 1.1; g.add(spike);
    }
    for (const sd of [-1, 1]) {
      const arm = cyl(0.14, 0.18, 1.15, dark, sd * 0.85, 1.15, 0.2);
      arm.rotation.z = sd * 0.55; g.add(arm);
      g.add(sph(0.24, c, sd * 1.15, 0.62, 0.35));
      g.add(box(0.34, 0.2, 0.6, dark, sd * 0.38, 0.1, 0.15));
    }
    if (foe.shape === "angler") {
      const stalk = cyl(0.04, 0.04, 1.0, dark, 0, 2.7, 0.3); stalk.rotation.x = 0.6; g.add(stalk);
      g.add(sph(0.18, 0xffe9a8, 0, 3.0, 0.65, { emissive: 0xaa7700 }));
      const lure = new T.PointLight(0xffd76b, 1.6, 6); lure.position.set(0, 3, 0.8); g.add(lure);
    }
    if (foe.shape === "nautilus" || foe.shape === "mother") {
      const shell = mesh(new T.TorusGeometry(0.72, 0.34, 12, 28), 0xf0d9a8, 0, 1.7, -0.35);
      g.add(shell);
    }
    eyes(g, 2.1, 0.58, 0.2, 0xffe9a8); teeth(g, 1.82, 0.6, 5, 0.45);
  }
  g.scale.setScalar(s);
  g.userData.baseY = 0;
  return g;
}

export class TideScene {
  constructor(canvas) {
    this.renderer = new T.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = T.PCFSoftShadowMap;
    this.scene = new T.Scene();
    this.scene.background = new T.Color(0x0a2438);
    this.scene.fog = new T.Fog(0x0a2438, 26, 60);
    this.camera = new T.PerspectiveCamera(46, 16 / 9, 0.1, 120);
    this.camera.position.set(0, 4.6, 13.5);
    this.camera.lookAt(0, 1.7, 0);
    this.mode = "combat";
    this.foeGroups = [];
    this.buildEnvironment();
    this.captain = buildCaptain();
    this.captain.position.set(-4.6, 0.55, 0.6);
    this.captain.rotation.y = 0.55;
    this.scene.add(this.captain);
    this.resize();
  }
  resize() {
    const w = window.innerWidth, h = window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }
  buildEnvironment() {
    const sc = this.scene;
    sc.add(new T.AmbientLight(0x8fc7dd, 0.85));
    const moonLight = new T.DirectionalLight(0xcfeaff, 1.7);
    moonLight.position.set(-8, 14, 7);
    moonLight.castShadow = true;
    moonLight.shadow.mapSize.set(1024, 1024);
    sc.add(moonLight);
    const warm = new T.PointLight(0xffb45e, 1.5, 18);
    warm.position.set(-6, 4.5, 3); sc.add(warm);
    // ocean
    const oceanGeo = new T.PlaneGeometry(90, 46, 72, 36);
    this.ocean = new T.Mesh(oceanGeo, mat(0x0d5a70, { roughness: 0.35, metalness: 0.25, emissive: 0x06303d }));
    this.ocean.rotation.x = -Math.PI / 2;
    this.ocean.position.set(0, -0.55, -8);
    this.oceanBase = oceanGeo.attributes.position.array.slice();
    sc.add(this.ocean);
    // ship deck
    const deck = new T.Group();
    for (let i = 0; i < 9; i++) {
      deck.add(box(13.5, 0.28, 0.72, i % 2 ? 0x7a4f28 : 0x8a5c30, 0, 0.32, -2.6 + i * 0.74));
    }
    deck.add(box(13.8, 0.5, 0.35, 0x5d3a1c, 0, 0.75, 3.35));
    deck.add(box(13.8, 0.5, 0.35, 0x5d3a1c, 0, 0.75, -3.0));
    const mast = cyl(0.16, 0.22, 8.5, 0x5d3a1c, -6.1, 4.4, -1.6); deck.add(mast);
    const sail = mesh(new T.PlaneGeometry(3.4, 3.2, 8, 8),
      0xf3e6cf, -4.6, 6.3, -1.7, { side: T.DoubleSide, roughness: 0.9 });
    deck.add(sail); this.sail = sail;
    deck.add(cyl(0.07, 0.07, 3.8, 0x5d3a1c, -4.6, 7.9, -1.7)).children;
    deck.children[deck.children.length - 1].rotation.z = Math.PI / 2;
    // lanterns, barrels, chest, ropes
    for (const [x, z] of [[-6.1, 1.8], [-2.5, -2.7], [5.9, -2.7]]) {
      deck.add(cyl(0.06, 0.06, 2.6, 0x3a2812, x, 1.7, z));
      deck.add(box(0.34, 0.44, 0.34, 0xffc46b, x, 3.15, z, { emissive: 0xaa6600 }));
      const l = new T.PointLight(0xffb45e, 0.9, 7); l.position.set(x, 3.2, z + 0.4); deck.add(l);
    }
    for (const [x, z] of [[-6.2, 2.6], [-5.5, 2.75], [6.3, 2.5]]) {
      deck.add(cyl(0.42, 0.42, 0.85, 0x8a5c30, x, 0.9, z));
      const hoop = mesh(new T.TorusGeometry(0.43, 0.045, 8, 20), 0x3a3f45, x, 1.05, z);
      hoop.rotation.x = Math.PI / 2; deck.add(hoop);
    }
    const chest = box(1.15, 0.62, 0.75, 0x6e451d, -5.9, 0.78, 1.15); deck.add(chest);
    deck.add(box(1.2, 0.18, 0.8, 0x8a5c30, -5.9, 1.16, 1.15));
    for (let i = 0; i < 12; i++) deck.add(sph(0.09, 0xf2b63c, -6.25 + (i % 4) * 0.22, 1.3, 0.95 + Math.floor(i / 4) * 0.2, { emissive: 0x664400, metalness: 0.8 }));
    sc.add(deck);
    // islands, rocks, coral, lighthouse
    const isle = (x, z, s, c = 0x2c5d66) => {
      const g = new T.Group();
      g.add(cone(2.2 * s, 2.6 * s, c, 0, 0.6 * s, 0));
      g.add(cone(1.4 * s, 1.9 * s, 0x3a7d74, 1.1 * s, 0.4 * s, 0.4));
      g.add(sph(0.7 * s, 0x9fd8c9, 0, 1.85 * s, 0));
      g.position.set(x, -0.4, z); sc.add(g);
    };
    isle(-11, -14, 1.5); isle(10.5, -15, 1.8); isle(3, -19, 2.2, 0x244e63); isle(-4, -17, 1.2);
    for (const [x, z, s] of [[7.8, -4.5, 1], [-8.4, -5, 0.8], [5.6, 3.9, 0.6], [-7.6, 4.1, 0.55]]) {
      sc.add(cone(0.8 * s, 1.6 * s, 0x49606e, x, 0.1, z));
      sc.add(cone(0.22 * s, 0.9 * s, 0xff7f6b, x + 0.5 * s, 0.35, z + 0.3));
      sc.add(cone(0.16 * s, 0.65 * s, 0xffa08a, x - 0.45 * s, 0.25, z + 0.2));
    }
    const lh = new T.Group();
    lh.add(cyl(0.55, 0.8, 3.6, 0xf3e6cf, 0, 1.8, 0));
    lh.add(cyl(0.62, 0.7, 0.8, 0xb03a2e, 0, 2.4, 0));
    lh.add(cyl(0.45, 0.45, 0.55, 0xffc46b, 0, 3.85, 0, { emissive: 0xaa6600 }));
    lh.add(cone(0.65, 0.7, 0x27313a, 0, 4.45, 0));
    const beam = mesh(new T.ConeGeometry(1.1, 7, 20, 1, true), 0xffe9a8, -3.2, 3.85, 0,
      { transparent: true, opacity: 0.16, emissive: 0xaa8800, depthWrite: false });
    beam.rotation.z = -Math.PI / 2.15; lh.add(beam);
    lh.position.set(12.5, -0.2, -11); sc.add(lh);
    // moon + stars
    const moon = sph(1.15, 0xf7f3d8, -9.5, 9.5, -24, { emissive: 0x999966 });
    sc.add(moon);
    const starGeo = new T.BufferGeometry();
    const pts = [];
    let seed = 42;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let i = 0; i < 420; i++) pts.push(-30 + rnd() * 60, 5 + rnd() * 16, -26 - rnd() * 8);
    starGeo.setAttribute("position", new T.Float32BufferAttribute(pts, 3));
    sc.add(new T.Points(starGeo, new T.PointsMaterial({ color: 0xd8f4ff, size: 0.09 })));
    // foam rings
    this.foam = [];
    for (let i = 0; i < 14; i++) {
      const ring = mesh(new T.TorusGeometry(0.5 + rnd() * 0.9, 0.045, 6, 26), 0xbfeef5,
        -10 + rnd() * 20, -0.28, -6 + rnd() * 9, { transparent: true, opacity: 0.55, emissive: 0x1e5a66 });
      ring.rotation.x = Math.PI / 2;
      this.foam.push(ring); sc.add(ring);
    }
  }
  setFoes(foes) {
    for (const g of this.foeGroups) this.scene.remove(g);
    this.foeGroups = foes.map((foe, i) => {
      const g = buildFoe(foe);
      const slots = foes.length === 1 ? [[3.4, 0.55, -0.2]]
        : foes.length === 2 ? [[2.2, 0.55, 0.7], [4.9, 0.55, -0.7]]
        : [[0.4, 0.55, 0.9], [2.7, 0.55, -0.55], [4.8, 0.55, 0.75]];
      const [x, y, z] = slots[i] || [6, 0.55, 0];
      g.position.set(x, y, z);
      g.rotation.y = -0.38;
      g.userData.foe = foe;
      this.scene.add(g);
      return g;
    });
  }
  screenPos(obj, lift = 3.1) {
    const v = new T.Vector3();
    obj.getWorldPosition(v);
    v.y += lift * (obj.scale.y || 1);
    v.project(this.camera);
    return { x: (v.x * 0.5 + 0.5) * window.innerWidth, y: (-v.y * 0.5 + 0.5) * window.innerHeight };
  }
  render(time, shake = 0) {
    const t = time / 1000;
    const pos = this.ocean.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = this.oceanBase[i * 3], y = this.oceanBase[i * 3 + 1];
      pos.setZ(i, Math.sin(x * 0.55 + t * 1.6) * 0.22 + Math.cos(y * 0.8 + t * 1.1) * 0.18);
    }
    pos.needsUpdate = true;
    this.captain.position.y = 0.55 + Math.sin(t * 1.7) * 0.05;
    if (this.captain.userData.compass) this.captain.userData.compass.rotation.z = Math.sin(t * 2) * 0.25;
    this.foeGroups.forEach((g, i) => {
      const foe = g.userData.foe;
      const dead = foe && foe.hp <= 0;
      g.position.y = 0.55 + Math.sin(t * 1.9 + i * 1.7) * 0.09 - (dead ? 1.6 : 0);
      g.rotation.z = dead ? 0.9 : Math.sin(t * 1.4 + i) * 0.045;
      g.visible = !dead || g.position.y > -0.6;
    });
    this.foam.forEach((f, i) => { const s = 1 + Math.sin(t * 1.3 + i) * 0.18; f.scale.set(s, s, 1); });
    if (this.sail) this.sail.rotation.y = Math.sin(t * 0.9) * 0.08;
    const sh = shake > 0 ? (Math.random() - 0.5) * shake * 0.012 : 0;
    this.camera.position.x = sh;
    this.camera.position.y = 4.6 + Math.sin(t * 0.6) * 0.12 + sh;
    this.camera.lookAt(0, 1.7, 0);
    this.renderer.render(this.scene, this.camera);
  }
}
