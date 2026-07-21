import * as THREE from 'three';
import type { Annotation } from './types';

/**
 * B-2"幽灵"隐身战略轰炸机：纯飞翼布局。
 * 俯视平面形状决定一切——直线前缘 + 双 W 锯齿后缘 + 尾部"海狸尾"尖点。
 */

export const b2Annotations: Annotation[] = [
  {
    key: 'flying-wing',
    name: { zh: '飞翼布局', en: 'Flying wing' },
    desc: {
      zh: '没有机身、没有尾翼，整架飞机就是一片翼展 52.4 米的机翼。这是隐身与航程的最优解，也是航空史上最激进的布局之一。',
      en: 'No fuselage, no tail — the entire airplane is a single 52.4 m wing. The most radical answer to stealth and range ever flown.',
    },
    position: [13, 1.2, 0],
  },
  {
    key: 'cockpit',
    name: { zh: '双人座舱', en: 'Two-seat cockpit' },
    desc: {
      zh: '两名乘员并排坐在中央鼓包内，环绕式风挡提供视野；长航时任务中舱内还带有简易生活设施。',
      en: 'Two crew sit side by side in the center bulge behind a wrap-around windshield, with basic amenities for marathon missions.',
    },
    position: [0, 2.0, -3.6],
  },
  {
    key: 'intakes',
    name: { zh: '背部进气道', en: 'Dorsal intakes' },
    desc: {
      zh: '四台涡扇发动机深埋体内，进气口开在机背——地面雷达既看不见发动机风扇，也遮住了红外特征。',
      en: 'Four buried turbofans breathe through dorsal inlets, hiding the fan faces from ground radar and masking heat signature.',
    },
    position: [2.9, 1.9, -1.4],
  },
  {
    key: 'exhausts',
    name: { zh: '尾喷口', en: 'Exhausts' },
    desc: {
      zh: '排气经扁平尾喷口从机背上表面排出，高温气流被机翼遮蔽并快速冷却，进一步降低红外信号。',
      en: 'Flattened over-wing exhausts shield and cool the hot exhaust flow, further reducing the infrared signature.',
    },
    position: [2.1, 1.6, 3.8],
  },
  {
    key: 'sawtooth',
    name: { zh: '双 W 锯齿后缘', en: 'Double-W trailing edge' },
    desc: {
      zh: '后缘呈双 W 锯齿形，所有边缘都按少数几个角度对齐，把雷达波反射集中到几个无害方向。',
      en: 'The double-W trailing edge aligns every edge to a handful of angles, channeling radar reflections into a few harmless directions.',
    },
    position: [-11, 1.0, 8.2],
  },
  {
    key: 'elevons',
    name: { zh: '升降副翼', en: 'Elevons' },
    desc: {
      zh: '后缘的多组升降副翼同时承担升降舵与副翼的职责，由电传飞控计算机时刻微调，让这片"不稳定"的机翼平稳飞行。',
      en: 'Multiple elevons do the work of both elevators and ailerons, constantly trimmed by fly-by-wire computers to keep the unstable wing steady.',
    },
    position: [19, 0.8, 6.0],
  },
  {
    key: 'drag-rudder',
    name: { zh: '阻力方向舵', en: 'Split drag rudder' },
    desc: {
      zh: '翼尖处上下两片舵面可以像贝壳一样张开，用不对称阻力实现没有垂尾的偏航控制。',
      en: 'Clamshell surfaces at the wingtips split open to yaw the tailless jet with asymmetric drag.',
    },
    position: [24.3, 0.8, 4.9],
  },
  {
    key: 'stealth',
    name: { zh: '隐身涂层', en: 'Stealth coating' },
    desc: {
      zh: '深灰色吸波涂层覆盖全身，配合外形设计，使这架 52 米翼展的巨机在雷达上只剩一只鸟般的回波。',
      en: 'Radar-absorbent coating over the whole airframe: a 52-meter giant with the radar return of a bird.',
    },
    position: [-4.5, 1.7, -5.5],
  },
];

export interface B2Model {
  root: THREE.Group;
  /** 升降副翼铰链组（左右各两组） */
  elevons: THREE.Object3D[];
  /** 翼尖阻力方向舵上/下片 */
  dragRudders: { top: THREE.Object3D; bottom: THREE.Object3D }[];
}

export function createB2Spirit(): B2Model {
  const root = new THREE.Group();
  root.name = 'b2-spirit';

  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x3a3e43, roughness: 0.55, metalness: 0.25 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x17191c, roughness: 0.4, metalness: 0.6 });
  const canopyMat = new THREE.MeshStandardMaterial({ color: 0x101418, roughness: 0.15, metalness: 0.9 });

  // ---- 飞翼平面形状（俯视）：直线前缘 + 双 W 锯齿后缘 ----
  const half: [number, number][] = [
    [0, -10.5], // 机头
    [26.2, 1.6], // 翼尖前缘
    [26.2, 4.4], // 翼尖后缘
    [21.5, 6.7], // 外锯齿
    [16.5, 5.0], // 前点
    [11, 8.0], // 内锯齿
    [6.5, 6.5], // 前点
    [0, 10.3], // 海狸尾
  ];
  const shape = new THREE.Shape();
  shape.moveTo(half[0][0], half[0][1]);
  for (let i = 1; i < half.length; i++) shape.lineTo(half[i][0], half[i][1]);
  for (let i = half.length - 2; i >= 1; i--) shape.lineTo(-half[i][0], half[i][1]);
  shape.closePath();

  const wingGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.5,
    bevelEnabled: true,
    bevelThickness: 0.3,
    bevelSize: 0.35,
    bevelSegments: 3,
  });
  wingGeo.rotateX(Math.PI / 2); // 俯视形状放平：shape y -> z（机头朝 -z），挤出方向 -> -y
  const wing = new THREE.Mesh(wingGeo, bodyMat);
  wing.position.y = 0.3;
  root.add(wing);

  // ---- 中央鼓包（ blended body ） ----
  const bulge = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 24), bodyMat);
  bulge.scale.set(4.6, 1.5, 6.6);
  bulge.position.set(0, 0.5, -0.4);
  root.add(bulge);

  // ---- 中央脊线：从座舱流向海狸尾的隆起 ----
  const spine = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), bodyMat);
  spine.scale.set(2.3, 1.25, 7.6);
  spine.position.set(0, 0.8, 1.0);
  root.add(spine);

  // ---- 座舱玻璃 ----
  const canopy = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18), canopyMat);
  canopy.scale.set(1.7, 0.85, 1.9);
  canopy.position.set(0, 1.55, -3.9);
  root.add(canopy);
  // 风挡分隔条
  for (const sx of [-0.5, 0, 0.5]) {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.5, 1.1), bodyMat);
    frame.position.set(sx, 1.75, -4.6);
    frame.rotation.x = 0.5;
    root.add(frame);
  }

  // ---- 背部进气道 ----
  for (const side of [-1, 1] as const) {
    const bump = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), bodyMat);
    bump.scale.set(1.7, 0.85, 3.0);
    bump.position.set(side * 2.9, 1.15, -1.2);
    root.add(bump);
    // 进气口（前缘深色开口）
    const inlet = new THREE.Mesh(new THREE.CircleGeometry(0.62, 20), darkMat);
    inlet.position.set(side * 2.9, 1.5, -2.9);
    inlet.rotation.x = -Math.PI / 3;
    root.add(inlet);
  }

  // ---- 尾喷口 ----
  for (const side of [-1, 1] as const) {
    const exhaust = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.08, 2.6), darkMat);
    exhaust.position.set(side * 2.1, 1.62, 3.8);
    root.add(exhaust);
  }

  // ---- 升降副翼（每侧两组，挂在铰链组上可动） ----
  const elevons: THREE.Object3D[] = [];
  const elevonDefs: { cx: number; cz: number; angle: number; len: number }[] = [
    { cx: 19.2, cz: 5.85, angle: Math.atan2(1.7, 5), len: 4.2 }, // 外组，沿外锯齿段
    { cx: 8.6, cz: 7.2, angle: Math.atan2(1.5, 4.5), len: 3.6 }, // 内组
  ];
  for (const side of [-1, 1] as const) {
    for (const def of elevonDefs) {
      const hinge = new THREE.Group();
      hinge.position.set(side * def.cx, 0.15, def.cz);
      hinge.rotation.y = side > 0 ? -def.angle : Math.PI + def.angle;
      const panel = new THREE.Mesh(new THREE.BoxGeometry(def.len, 0.09, 1.1), bodyMat);
      panel.position.z = 0.55; // 铰链在前缘
      hinge.add(panel);
      root.add(hinge);
      elevons.push(hinge);
    }
  }

  // ---- 翼尖阻力方向舵（上下对开） ----
  const dragRudders: { top: THREE.Object3D; bottom: THREE.Object3D }[] = [];
  for (const side of [-1, 1] as const) {
    const make = (yOff: number) => {
      const hinge = new THREE.Group();
      hinge.position.set(side * 24.6, 0.35 + yOff, 4.6);
      const panel = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.07, 1.0), bodyMat);
      panel.position.x = side * 0.85; // 铰链在内侧
      hinge.add(panel);
      root.add(hinge);
      return hinge;
    };
    dragRudders.push({ top: make(0.06), bottom: make(-0.06) });
  }

  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });

  return { root, elevons, dragRudders };
}
