// Reusable, deterministic Three.js building blocks for the film.
// Nothing here keeps a clock: callers pass absolute time and set absolute state.
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {SVGLoader} from 'three/examples/jsm/loaders/SVGLoader.js';
import {LOGOMARK_COLOR, LOGOMARK_WHITE} from '../brand';

export const C = {
  red: 0xed1c24, deepRed: 0x95190f, navy: 0x131a28, slate: 0x384e74,
  ink: 0x1b2a3f, paper: 0xffffff, mist: 0xeef2f6, steel: 0x8fa3b8, cloud: 0xdfe6ee,
  green: 0x1f9d6a, amber: 0xf0a23a, teal: 0x2a9d8f, sky: 0x3d8bd9, violet: 0x7b61ff,
  skin1: 0xe9b991, skin2: 0xc68a62, skin3: 0x8d5a3b, hair: 0x2b2420,
};
export const CSS = {
  red: '#ED1C24', deepRed: '#95190F', navy: '#131A28', slate: '#384E74', ink: '#1B2A3F',
  muted: '#62748A', line: '#D5DEE8', paper: '#FFFFFF', green: '#1F9D6A', amber: '#F0A23A',
  teal: '#2A9D8F', violet: '#7B61FF', sky: '#3D8BD9', mist: '#EEF2F6',
};

// ---------- math ----------
export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const seg = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
export const smooth = (v: number) => { v = clamp01(v); return v * v * (3 - 2 * v); };
export const easeOut = (v: number) => { v = clamp01(v); return 1 - Math.pow(1 - v, 3); };
export const easeInOut = (v: number) => { v = clamp01(v); return v < .5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2; };
export const backOut = (v: number) => { v = clamp01(v); const c = 1.4; return 1 + (c + 1) * Math.pow(v - 1, 3) + c * Math.pow(v - 1, 2); };
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const win = (t: number, a: number, b: number, fi = .45, fo = .45) => Math.min(smooth((t - a) / fi), 1 - smooth((t - (b - fo)) / fo));
export const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export function hash(i: number) { let x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

// ---------- geometry / materials ----------
const geoCache = new Map<string, THREE.BufferGeometry>();
export function rbox(w: number, h: number, d: number, r = .05, s = 3) {
  const k = `rb${w},${h},${d},${r},${s}`;
  let g = geoCache.get(k);
  if (!g) { g = new RoundedBoxGeometry(w, h, d, s, Math.min(r, w / 2, h / 2, d / 2)); geoCache.set(k, g); }
  return g;
}
export function std(color: number, rough = .55, metal = .05, extra: THREE.MeshStandardMaterialParameters = {}) {
  return new THREE.MeshStandardMaterial({color, roughness: rough, metalness: metal, ...extra});
}
export function glow(color: number, intensity = 1.6) {
  return new THREE.MeshStandardMaterial({color, emissive: color, emissiveIntensity: intensity, roughness: .4, metalness: 0});
}
export function basic(color: number, opacity = 1) {
  return new THREE.MeshBasicMaterial({color, transparent: opacity < 1, opacity, depthWrite: opacity >= 1});
}
export function add<T extends THREE.Object3D>(parent: THREE.Object3D, obj: T, x = 0, y = 0, z = 0): T {
  obj.position.set(x, y, z); parent.add(obj); return obj;
}
export function box(parent: THREE.Object3D, w: number, h: number, d: number, m: THREE.Material, x = 0, y = 0, z = 0, r = .04) {
  return add(parent, new THREE.Mesh(r > 0 ? rbox(w, h, d, r) : new THREE.BoxGeometry(w, h, d), m), x, y, z);
}

function roundedPanelShape(w: number, h: number, radius: number) {
  const x = w / 2, y = h / 2, r = Math.min(radius, x, y);
  const shape = new THREE.Shape();
  shape.moveTo(-x + r, -y);
  shape.lineTo(x - r, -y);
  shape.absarc(x - r, -y + r, r, -Math.PI / 2, 0, false);
  shape.lineTo(x, y - r);
  shape.absarc(x - r, y - r, r, 0, Math.PI / 2, false);
  shape.lineTo(-x + r, y);
  shape.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI, false);
  shape.lineTo(-x, -y + r);
  shape.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5, false);
  shape.closePath();
  return shape;
}

// Screen corners are set by the silhouette, independently of panel thickness.
export function panelShell(parent: THREE.Object3D, w: number, h: number, d: number, m: THREE.Material, z: number, radius: number) {
  const key = `panel-${w},${h},${d},${radius}`;
  let geometry = geoCache.get(key);
  if (!geometry) {
    const bevel = Math.min(.014, d / 4, radius / 3);
    const depth = d - 2 * bevel;
    geometry = new THREE.ExtrudeGeometry(roundedPanelShape(w - 2 * bevel, h - 2 * bevel, radius - bevel), {
      depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 8,
    });
    geometry.translate(0, 0, -depth / 2);
    geoCache.set(key, geometry);
  }
  return add(parent, new THREE.Mesh(geometry, m), 0, 0, z);
}

// Fade an object tree deterministically (materials must not be shared across fade groups).
export function fade(obj: THREE.Object3D, a: number) {
  obj.visible = a > .002;
  if (!obj.visible) return;
  obj.traverse(o => {
    const m = (o as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined;
    if (!m) return;
    (Array.isArray(m) ? m : [m]).forEach(mm => {
      const base = (mm.userData.baseOpacity ??= mm.opacity);
      mm.opacity = base * a;
      const shouldBlend = a < .999 || base < .999 || mm.userData.forceTransparent;
      if (mm.transparent !== shouldBlend) { mm.transparent = shouldBlend; mm.needsUpdate = true; }
    });
  });
}

// ---------- canvas textures & labels ----------
export function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d')!;
  draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  return t;
}
export function rr(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath(); g.roundRect(x, y, w, h, r);
}
export type LabelOpts = {
  size?: number; weight?: number; family?: 'Jakarta' | 'DM'; color?: string; bg?: string | null;
  border?: string | null; padX?: number; padY?: number; radius?: number; worldH?: number; dot?: string | null;
  icon?: string | null;
};
// Camera-facing label. worldH = height of the whole pill in world units.
export function label(text: string, o: LabelOpts = {}) {
  const size = o.size ?? 44, weight = o.weight ?? 700, family = o.family ?? 'DM';
  const padX = o.padX ?? (o.bg ? size * .62 : 4), padY = o.padY ?? (o.bg ? size * .38 : 4);
  const s = 2;
  const font = `${weight} ${size * s}px ${family}, Arial, sans-serif`;
  const probe = document.createElement('canvas').getContext('2d')!;
  probe.font = font;
  const dotW = o.dot ? size * .9 : 0;
  const tw = probe.measureText(text).width / s;
  const W = Math.ceil(tw + padX * 2 + dotW), H = Math.ceil(size * 1.32 + padY * 2);
  const tex = canvasTex(W * s, H * s, g => {
    g.scale(s, s);
    if (o.bg) {
      rr(g, 1, 1, W - 2, H - 2, o.radius ?? H / 2); g.fillStyle = o.bg; g.fill();
      if (o.border) { g.lineWidth = 2; g.strokeStyle = o.border; g.stroke(); }
    }
    if (o.dot) { g.fillStyle = o.dot; g.beginPath(); g.arc(padX + size * .3, H / 2, size * .2, 0, Math.PI * 2); g.fill(); }
    g.font = `${weight} ${size}px ${family}, Arial, sans-serif`;
    g.fillStyle = o.color ?? CSS.ink; g.textBaseline = 'middle';
    g.fillText(text, padX + dotW, H / 2 + size * .04);
  });
  const mat = new THREE.SpriteMaterial({map: tex, transparent: true, depthTest: false, depthWrite: false});
  mat.userData.forceTransparent = true;
  const sp = new THREE.Sprite(mat);
  const wh = o.worldH ?? .5;
  sp.scale.set(wh * W / H, wh, 1);
  sp.renderOrder = 20;
  sp.userData.baseScale = sp.scale.clone();
  return sp;
}
export function setLabel(sp: THREE.Sprite, a: number, pop = 1) {
  fade(sp, a);
  const b = sp.userData.baseScale as THREE.Vector3;
  sp.scale.set(b.x * pop, b.y * pop, 1);
}

// Flat textured plane (UI faces, documents). Front-facing, crisp.
export function texPlane(tex: THREE.Texture, w: number, h: number, radius = 0) {
  const m = new THREE.MeshBasicMaterial({map: tex, transparent: true, toneMapped: false});
  if (radius === 0) return new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
  const geometry = new THREE.ShapeGeometry(roundedPanelShape(w, h, radius), 8);
  const uv = geometry.getAttribute('uv');
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, .5 + uv.getX(i) / w, .5 + uv.getY(i) / h);
  }
  return new THREE.Mesh(geometry, m);
}

export function contactShadow(w: number, d: number, opacity = .35, color = '0,0,0') {
  const tex = canvasTex(256, 256, (g, W, H) => {
    const gr = g.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W / 2);
    gr.addColorStop(0, `rgba(${color},1)`); gr.addColorStop(1, `rgba(${color},0)`);
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({map: tex, transparent: true, opacity, depthWrite: false}));
  m.rotation.x = -Math.PI / 2; m.renderOrder = 1;
  return m;
}

// ---------- tubes / paths ----------
export type Path = {mesh: THREE.Mesh; curve: THREE.Curve<THREE.Vector3>; segs: number; radial: number};
export function tube(parent: THREE.Object3D, pts: THREE.Vector3[] | THREE.Curve<THREE.Vector3>, radius: number, m: THREE.Material, segs = 80, radial = 8, tension = .25): Path {
  const curve = Array.isArray(pts) ? new THREE.CatmullRomCurve3(pts, false, 'catmullrom', tension) : pts;
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, segs, radius, radial, false), m);
  parent.add(mesh);
  return {mesh, curve, segs, radial};
}
export function tubeProgress(p: Path, v: number) {
  const n = Math.round(p.segs * clamp01(v));
  p.mesh.geometry.setDrawRange(0, n * p.radial * 6);
  p.mesh.visible = n > 0;
}
export function linePath(parent: THREE.Object3D, pts: THREE.Vector3[], color: number, dashed = false, opacity = 1) {
  const g = new THREE.BufferGeometry().setFromPoints(pts);
  const m = dashed
    ? new THREE.LineDashedMaterial({color, dashSize: .18, gapSize: .14, transparent: true, opacity})
    : new THREE.LineBasicMaterial({color, transparent: true, opacity});
  const l = new THREE.Line(g, m);
  if (dashed) l.computeLineDistances();
  parent.add(l);
  return l;
}

// ---------- props ----------
export function person(o: {shirt: number; skin?: number; hair?: number; pose?: 'type' | 'stand' | 'headset' | 'point'; standing?: boolean}) {
  const group = new THREE.Group();
  const skin = std(o.skin ?? C.skin1, .84, 0), cloth = std(o.shirt, .88, 0);
  const hair = std(o.hair ?? 0x293548, .84, 0), trousers = std(0x28374d, .89, 0), shoes = std(0x192637, .82, 0);
  const height = o.standing ? .62 : 0;
  function oval(parent: THREE.Group, material: THREE.Material, size: number[], x: number, y: number, z: number) {
    const mesh = add(parent, new THREE.Mesh(new THREE.SphereGeometry(1, 24, 18), material), x, y, z);
    mesh.scale.set(size[0], size[1], size[2]);
    return mesh;
  }
  function limb(parent: THREE.Group, from: THREE.Vector3, to: THREE.Vector3, radius: number, material: THREE.Material) {
    const midpoint = from.clone().lerp(to, .5);
    const mesh = add(parent, new THREE.Mesh(new THREE.CapsuleGeometry(radius, Math.max(.012, from.distanceTo(to) - radius * 1.25), 6, 14), material), midpoint.x, midpoint.y, midpoint.z);
    mesh.quaternion.setFromUnitVectors(v3(0, 1), to.clone().sub(from).normalize());
  }

  const torso = oval(group, cloth, [.285, .32, .176], 0, height + .48, 0);
  torso.rotation.x = o.standing ? 0 : .10;
  oval(group, cloth, [.23, .145, .166], 0, height + .27, 0);
  oval(group, skin, [.08, .12, .08], 0, height + .79, .032);
  const collar = std(0xe5eaf1, .88, 0);
  for (const side of [-1, 1]) {
    const lapel = box(group, .08, .23, .035, collar, side * .048, height + .667, .146, .014);
    lapel.rotation.z = side * .28;
  }

  const head = add(group, new THREE.Group(), 0, height + .995, .035);
  oval(head, skin, [.192, .226, .184], 0, 0, 0);
  for (const side of [-1, 1]) {
    oval(head, skin, [.048, .064, .048], side * .177, -.02, .014);
    oval(head, shoes, [.020, .026, .012], side * .071, .025, .174);
    const brow = oval(head, hair, [.04, .01, .012], side * .071, .076, .164);
    brow.rotation.z = side * .13;
  }
  oval(head, skin, [.043, .043, .038], 0, -.017, .177);
  const mouth = new THREE.QuadraticBezierCurve3(v3(-.045, -.074, .174), v3(0, -.109, .182), v3(.045, -.074, .174));
  add(head, new THREE.Mesh(new THREE.TubeGeometry(mouth, 12, .007, 6, false), std(0x8b5247, .92, 0)));
  oval(head, hair, [.198, .165, .174], 0, .091, -.037);
  const sweep = oval(head, hair, [.156, .078, .089], -.053, .158, .111);
  sweep.rotation.z = .35;
  oval(head, hair, [.065, .117, .09], .143, .061, .031);
  if (o.standing) oval(head, hair, [.21, .213, .119], 0, -.035, -.123);

  const arm = (side: number) => {
    const pivot = add(group, new THREE.Group(), side * .217, height + .635, 0);
    if (o.standing) {
      const elbow = v3(side * .086, -.255, .045);
      const hand = v3(-side * .125, -.163 + side * .035, .186);
      limb(pivot, v3(0, .008, 0), elbow, .081, cloth);
      limb(pivot, elbow, hand, .069, cloth);
      oval(pivot, skin, [.056, .042, .047], hand.x, hand.y, hand.z + .024);
    } else {
      const elbow = v3(side * .038, -.242, .118);
      const hand = v3(-side * .042, -.185, .325);
      limb(pivot, v3(0, .014, 0), elbow, .075, cloth);
      limb(pivot, elbow, hand, .06, cloth);
      oval(pivot, skin, [.061, .043, .074], hand.x, hand.y, hand.z + .027);
    }
    return pivot;
  };
  const armL = arm(-1), armR = arm(1);
  if (o.standing) box(group, .43, .43, .322, std(0x397777, .9, 0), 0, .592, .007, .063);
  for (const side of [-1, 1]) {
    const x = side * .117;
    const knee = o.standing ? v3(x + side * .011, .36, .026) : v3(x, .075, .235);
    const ankle = o.standing ? v3(x + side * .02, .075, .027) : v3(x, -.365, .296);
    limb(group, v3(x, height + .184, .026), knee, .101, trousers);
    limb(group, knee, ankle, o.standing ? .064 : .086, o.standing ? skin : trousers);
    box(group, .183, .114, .284, shoes, ankle.x, ankle.y - .018, ankle.z + .059, .052);
  }
  if (o.pose === 'headset') {
    const headset = std(0x202d42, .82, 0);
    add(head, new THREE.Mesh(new THREE.TorusGeometry(.204, .017, 8, 32, Math.PI), headset), 0, .018, .006);
    for (const side of [-1, 1]) box(head, .058, .116, .096, headset, side * .185, -.013, .009, .028);
    limb(head, v3(.177, -.043, .026), v3(.124, -.069, .154), .013, headset);
  }
  return {group, head, armL, armR};
}

export function chair(parent: THREE.Object3D, x = 0, y = 0, z = 0) {
  const seat = add(parent, new THREE.Group(), x, y, z);
  const cushion = std(0xbd2738, .86, 0), frame = std(0x2a3b53, .86, 0);
  box(seat, .59, .134, .51, cushion, 0, .43, 0, .064);
  const back = box(seat, .58, .58, .15, cushion, 0, .77, -.24, .073);
  back.rotation.x = .12;
  add(seat, new THREE.Mesh(new THREE.CylinderGeometry(.056, .08, .33, 16), frame), 0, .225, 0);
  for (const side of [-1, 1]) {
    box(seat, .059, .21, .055, frame, side * .275, .52, -.03, .025);
    box(seat, .104, .06, .34, frame, side * .275, .633, -.038, .028);
  }
  for (let i = 0; i < 5; i++) {
    const spoke = add(seat, new THREE.Group(), 0, .082, 0);
    spoke.rotation.y = i * Math.PI * .4;
    box(spoke, .063, .056, .28, frame, 0, 0, .13, .025);
    add(spoke, new THREE.Mesh(new THREE.SphereGeometry(.055, 14, 10), frame), 0, -.026, .265);
  }
  return seat;
}

export function desk(parent: THREE.Object3D, screenTex: THREE.Texture) {
  const group = add(parent, new THREE.Group());
  const ivory = std(0xe3e6eb, .84, 0), navy = std(0x30415b, .83, 0);
  box(group, 2.18, .149, 1.12, ivory, 0, .78, 0, .071);
  for (const x of [-.87, .87]) box(group, .19, .72, .87, ivory, x, .353, -.035, .082);
  box(group, 1.58, .33, .095, ivory, 0, .559, -.402, .041);
  box(group, .38, .061, .25, navy, 0, .882, -.26, .028);
  box(group, .13, .27, .095, navy, 0, 1.015, -.29, .042);
  const monitor = add(group, new THREE.Group(), 0, 1.399, -.26);
  monitor.rotation.x = -.11;
  panelShell(monitor, 1.15, .69, .132, navy, 0, .078);
  const screen = add(monitor, texPlane(screenTex, 1.015, .55, .046), 0, .014, .068);
  box(group, .58, .045, .21, navy, 0, .873, .25, .021);
  for (const row of [-.054, .012, .066]) box(group, .42, .014, .035, std(0x61748e, .87, 0), 0, .898, .25 + row, .007);
  return {group, monitor, screen};
}

export function apiKey() {
  const shape = new THREE.Shape();
  shape.moveTo(-.094, .105);
  shape.lineTo(.531, .105);
  shape.quadraticCurveTo(.594, .105, .594, .045);
  shape.lineTo(.594, -.018);
  shape.quadraticCurveTo(.594, -.064, .548, -.065);
  shape.lineTo(.548, -.174);
  shape.quadraticCurveTo(.548, -.208, .515, -.208);
  shape.lineTo(.461, -.208);
  shape.quadraticCurveTo(.428, -.208, .428, -.174);
  shape.lineTo(.428, -.075);
  shape.lineTo(.322, -.075);
  shape.lineTo(.322, -.174);
  shape.quadraticCurveTo(.322, -.208, .289, -.208);
  shape.lineTo(.235, -.208);
  shape.quadraticCurveTo(.202, -.208, .202, -.174);
  shape.lineTo(.202, -.075);
  shape.lineTo(-.092, -.075);
  shape.bezierCurveTo(-.157, -.213, -.238, -.272, -.339, -.272);
  shape.bezierCurveTo(-.492, -.272, -.615, -.151, -.615, .004);
  shape.bezierCurveTo(-.615, .154, -.490, .277, -.338, .277);
  shape.bezierCurveTo(-.228, .277, -.137, .219, -.094, .105);
  shape.closePath();

  const opening = new THREE.Path();
  opening.absarc(-.34, .004, .145, 0, Math.PI * 2, true);
  opening.closePath();
  shape.holes.push(opening);

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: .095,
    bevelEnabled: true,
    bevelThickness: .031,
    bevelSize: .028,
    bevelSegments: 5,
    curveSegments: 22,
  });
  geometry.translate(0, 0, -.0475);
  return new THREE.Mesh(geometry, std(0xe9aa49, .78, 0));
}

// Request/payload card used everywhere: same object carries the story across scenes.
export function packet(face?: THREE.Texture, color = C.red, scale = 1) {
  const g = new THREE.Group();
  box(g, .66 * scale, .46 * scale, .07 * scale, std(0xf9fafb, .86, 0), 0, 0, 0, .035 * scale);
  box(g, .66 * scale, .085 * scale, .076 * scale, std(color, .8, 0), 0, .187 * scale, 0, .036 * scale);
  if (face) add(g, texPlane(face, .6 * scale, .32 * scale), 0, -.04 * scale, .037 * scale);
  return g;
}

export function routingPacket(face: THREE.Texture, color: number, scale = 1) {
  const group = new THREE.Group();
  const shell = std(color, .81, 0);
  box(group, .72, .53, .14, shell, 0, .017, -.04, .067);
  box(group, .57, .38, .058, std(0xecf0f5, .88, 0), 0, .089, .052, .026);
  add(group, texPlane(face, .49, .265), 0, .084, .082);
  const cut = new THREE.Shape();
  cut.moveTo(-.36, -.155);
  cut.quadraticCurveTo(-.36, -.248, -.261, -.248); cut.lineTo(.261, -.248);
  cut.quadraticCurveTo(.36, -.248, .36, -.155); cut.lineTo(.36, .095);
  cut.quadraticCurveTo(.265, .095, .203, .041);
  cut.bezierCurveTo(.13, -.067, -.13, -.067, -.203, .041);
  cut.quadraticCurveTo(-.265, .095, -.36, .095); cut.closePath();
  const pocket = new THREE.ExtrudeGeometry(cut, {depth: .083, bevelEnabled: true, bevelThickness: .023, bevelSize: .024, bevelSegments: 4, curveSegments: 12});
  add(group, new THREE.Mesh(pocket, shell), 0, 0, .079);
  group.scale.setScalar(scale);
  return group;
}

export function chip(parent: THREE.Object3D, s = 1, core = C.red) {
  const g = add(parent, new THREE.Group());
  // Soft 3D chip reference: preserve the layered body, raised red core, and pin rows.
  const body = std(0x26364b, .84, .05), face = std(0x334862, .80, .04), pin = std(0xd3dce4, .75, .06);
  box(g, 1.6 * s, .24 * s, 1.6 * s, body, 0, 0, 0, .076 * s);
  box(g, 1.24 * s, .095 * s, 1.24 * s, face, 0, .158 * s, 0, .04 * s);
  const coreM = std(core, .77, .04, {emissive: core, emissiveIntensity: .10});
  const coreMesh = box(g, .85 * s, .115 * s, .85 * s, coreM, 0, .246 * s, 0, .045 * s);
  for (let i = 0; i < 9; i++) {
    const q = (-.64 + i * .16) * s;
    box(g, .04 * s, .05 * s, .18 * s, pin, q, -.02 * s, .86 * s, .012 * s);
    box(g, .04 * s, .05 * s, .18 * s, pin, q, -.02 * s, -.86 * s, .012 * s);
    box(g, .18 * s, .05 * s, .04 * s, pin, .86 * s, -.02 * s, q, .012 * s);
    box(g, .18 * s, .05 * s, .04 * s, pin, -.86 * s, -.02 * s, q, .012 * s);
  }
  return {group: g, core: coreMesh, coreMat: coreM};
}

export function rack(parent: THREE.Object3D, h = 2.2) {
  const g = add(parent, new THREE.Group());
  box(g, .9, h, .8, std(0x1f2b3c, .45, .45), 0, h / 2, 0, .04);
  const leds: THREE.MeshStandardMaterial[] = [];
  const n = Math.floor((h - .3) / .2);
  for (let i = 0; i < n; i++) {
    const y = .22 + i * .2;
    box(g, .78, .14, .02, std(0x33445a, .5, .4), 0, y, .41, .01);
    const lm = glow(i % 3 === 0 ? C.red : 0x5ad1a4, 1.4);
    leds.push(lm);
    box(g, .05, .04, .02, lm, .3, y, .425, 0);
  }
  return {group: g, leds};
}

export function shieldMesh(color = C.red) {
  const sh = new THREE.Shape();
  sh.moveTo(0, 1.55); sh.lineTo(1.15, 1.05); sh.lineTo(1.03, -.2);
  sh.bezierCurveTo(.8, -1, 0, -1.4, 0, -1.4); sh.bezierCurveTo(-.8, -1, -1.03, -.2, -1.03, -.2);
  sh.lineTo(-1.15, 1.05); sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, {depth: .22, bevelEnabled: true, bevelSegments: 4, steps: 1, bevelSize: .07, bevelThickness: .07});
  geo.center();
  const g = new THREE.Group();
  g.add(new THREE.Mesh(geo, std(color, .82, 0)));
  const ck = new THREE.Shape();
  ck.moveTo(-.55, .05); ck.lineTo(-.33, .27); ck.lineTo(-.12, .06); ck.lineTo(.42, .6); ck.lineTo(.64, .38); ck.lineTo(-.12, -.38); ck.closePath();
  const ckm = new THREE.Mesh(new THREE.ExtrudeGeometry(ck, {depth: .08, bevelEnabled: false}), std(0xf4f7f9, .8, 0));
  ckm.position.z = .2; g.add(ckm);
  return {group: g, check: ckm};
}

// The generated robot supplies the chassis. The product avatar supplies Orbi's face.
export function orbi() {
  const group = new THREE.Group();
  const pearl = std(0xe9eff8, .63, 0);
  const navy = std(0x293a57, .73, 0);
  const visor = std(0x14213a, .57, 0, {emissive: 0x101a35, emissiveIntensity: .22});
  add(group, new THREE.Mesh(new THREE.SphereGeometry(.54, 48, 32), pearl));
  const face = add(group, new THREE.Mesh(new THREE.SphereGeometry(1, 40, 28), visor), 0, -.029, .385);
  face.scale.set(.397, .297, .171);
  add(group, new THREE.Mesh(new THREE.CylinderGeometry(.029, .041, .16, 20), navy), 0, .581, 0);
  add(group, new THREE.Mesh(new THREE.SphereGeometry(.080, 24, 18), std(0xe92434, .62, 0)), 0, .694, 0);

  const blue = basic(0x6191ff);
  const point = (x: number, y: number) => v3((x - 25) * .015, (14 - y) * .014, .563);
  for (const [x1, y1, cx, cy, x2, y2] of [
    [8, 17, 13, 7, 18, 17], [32, 17, 37, 7, 42, 17], [18, 24, 25, 28, 32, 24],
  ]) {
    const curve = new THREE.QuadraticBezierCurve3(point(x1, y1), point(cx, cy), point(x2, y2));
    add(group, new THREE.Mesh(new THREE.TubeGeometry(curve, 18, .016, 8, false), blue));
    for (const end of [curve.v0, curve.v2]) {
      add(group, new THREE.Mesh(new THREE.SphereGeometry(.016, 8, 6), blue), end.x, end.y, end.z);
    }
  }
  return group;
}

export function serverStack(color: number) {
  const group = new THREE.Group();
  const shell = std(color, .81, 0), navy = std(0x26374f, .87, 0), inset = std(0xc5d1df, .84, 0);
  box(group, 1.02, 1.16, .59, shell, 0, .58, 0, .15);
  for (const y of [.24, .58, .92]) {
    box(group, .83, .264, .107, navy, 0, y, .281, .046);
    add(group, new THREE.Mesh(new THREE.SphereGeometry(.047, 18, 12), inset), -.27, y, .335);
    for (const x of [.131, .216, .301]) box(group, .036, .101, .033, inset, x, y, .342, .016);
  }
  return group;
}

// Extrude the official SVG paths in their original order for the piece reveal.
export function modelHubMark(size = 4, depth = .5, variant: 'color' | 'white' = 'color') {
  const data = new SVGLoader().parse(variant === 'white' ? LOGOMARK_WHITE : LOGOMARK_COLOR);
  const g = new THREE.Group();
  const pieces: THREE.Group[] = [];
  const k = size / 40;
  const extrusion = depth / k;
  data.paths.forEach((path, index) => {
    const color = (path.color as THREE.Color).getHex();
    const shapes = (path as unknown as {toShapes: (isCCW: boolean) => THREE.Shape[]}).toShapes(true);
    const piece = new THREE.Group();

    const wallGeometry = new THREE.ExtrudeGeometry(shapes, {depth: extrusion, bevelEnabled: false, curveSegments: 28});
    const walls = wallGeometry.groups.filter(group => group.materialIndex === 1);
    wallGeometry.clearGroups();
    walls.forEach(({start, count}) => wallGeometry.addGroup(start, count, 0));
    wallGeometry.translate(-20, -20, -extrusion / 2);
    const wallMaterial = std(color, .54, .12);
    const wall = new THREE.Mesh(wallGeometry, [wallMaterial]);
    piece.add(wall);

    // Paint the front surfaces in SVG order, above the shared extrusion depth.
    const faceGeometry = new THREE.ShapeGeometry(shapes, 28);
    faceGeometry.translate(-20, -20, extrusion / 2 + .08);
    const face = new THREE.Mesh(faceGeometry, new THREE.MeshBasicMaterial({
      color, toneMapped: false, fog: false, side: THREE.DoubleSide,
      polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: -64 * (index + 1),
    }));
    face.renderOrder = 10 + index;
    piece.add(face);
    piece.scale.set(k, -k, k);

    faceGeometry.computeBoundingBox();
    const center = faceGeometry.boundingBox!.getCenter(new THREE.Vector3());
    piece.userData.centroid = new THREE.Vector3(center.x * k, -center.y * k, 0);
    pieces.push(piece);
    g.add(piece);
  });
  return {group: g, pieces};
}

