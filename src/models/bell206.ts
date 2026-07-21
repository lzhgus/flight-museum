import * as THREE from 'three';
import { airfoilSection, tubeBetween } from './parts';
import type { Annotation, ExhibitModelInstance } from './types';

/**
 * 贝尔 206 JetRanger 轻型直升机：气泡座舱 + 细长尾梁 + 滑橇起落架。
 * 真机尺寸：旋翼直径 10.16 m，机身长 9.5 m，高 2.9 m（机头朝 -Z）。
 */

export const bell206Annotations: Annotation[] = [
  {
    key: 'main-rotor',
    name: { zh: '主旋翼', en: 'Main rotor' },
    desc: {
      zh: '直径 10.16 米的两片桨叶跷跷板式（半刚性）旋翼，桨毂中央带稳定配重杆。结构简单可靠，是贝尔轻型直升机的标志性设计。',
      en: 'A 10.16 m two-blade teetering (semi-rigid) rotor with a stabilizer bar across the hub — simple, reliable, and a Bell light-helicopter trademark.',
    },
    position: [3.2, 2.9, 0.15],
  },
  {
    key: 'canopy',
    name: { zh: '气泡座舱', en: 'Bubble canopy' },
    desc: {
      zh: '大面积球形风挡提供近乎无遮挡的视野，座舱为 2+3 五座布局。极佳的视野让 JetRanger 成为观光、警用与新闻航拍的常客。',
      en: 'The goldfish-bowl windshield gives near-unobstructed visibility for the 2+3 five-seat cabin — a reason the JetRanger became a favorite for sightseeing, police and news work.',
    },
    position: [0, 1.85, -2.2],
  },
  {
    key: 'engine',
    name: { zh: '涡轴发动机', en: 'Turboshaft engine' },
    desc: {
      zh: '罗尔斯·罗伊斯 250（原艾利逊）系列涡轴发动机装在座舱后上方的发动机舱内，约 420 轴马力，经减速器同时驱动主旋翼与尾旋翼。',
      en: 'A Rolls-Royce 250 (ex-Allison) turboshaft of about 420 shp sits in the deck behind the mast, driving both main and tail rotors through a gearbox.',
    },
    position: [0.45, 2.35, 1.0],
  },
  {
    key: 'tail-rotor',
    name: { zh: '尾旋翼', en: 'Tail rotor' },
    desc: {
      zh: '尾梁左侧的两片式尾旋翼抵消主旋翼的反扭矩，并通过改变桨距控制直升机航向。',
      en: 'The two-blade tail rotor on the left side of the boom counters main-rotor torque and steers the helicopter in yaw.',
    },
    position: [-0.55, 1.95, 7.1],
  },
  {
    key: 'skids',
    name: { zh: '滑橇起落架', en: 'Skid landing gear' },
    desc: {
      zh: '没有机轮——两根弯管滑橇加四根减震支柱，结构轻、维护简单，可在草地、屋顶等各种地面起降，还可加装浮筒。',
      en: 'No wheels: two bent tube skids on four energy-absorbing struts — light, simple, and able to land almost anywhere; floats can be fitted for water.',
    },
    position: [1.0, 0.1, -0.6],
  },
  {
    key: 'tail-boom',
    name: { zh: '尾梁', en: 'Tail boom' },
    desc: {
      zh: '细长的锥形尾梁把尾旋翼撑到主旋翼桨盘之外，内部穿过一根长长的传动轴，是轻型直升机的典型布局。',
      en: 'The slender tapered boom holds the tail rotor clear of the main rotor disc, with a long driveshaft running inside — the classic light-helicopter layout.',
    },
    position: [0.3, 1.95, 3.6],
  },
  {
    key: 'fin',
    name: { zh: '垂直尾翼', en: 'Vertical fin' },
    desc: {
      zh: '尾端的后掠垂直尾翼在前飞时提供航向稳定性，分担尾旋翼的负荷；下方的尾撬防止尾旋翼在抬前轮着陆时触地。',
      en: 'The swept fin stabilizes yaw in forward flight, offloading the tail rotor; the stinger below keeps the rotor from striking the ground on nose-up landings.',
    },
    position: [0.25, 2.55, 7.0],
  },
];

export function createBell206(): ExhibitModelInstance {
  const root = new THREE.Group();
  root.name = 'bell-206';

  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf2f2f0, roughness: 0.45, metalness: 0.08 });
  const redMat = new THREE.MeshStandardMaterial({ color: 0xc8402e, roughness: 0.5, metalness: 0.1 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x11161b, roughness: 0.12, metalness: 0.9 });
  const bladeMat = new THREE.MeshStandardMaterial({ color: 0x24272b, roughness: 0.5, metalness: 0.4 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x7a7f85, roughness: 0.4, metalness: 0.7 });
  const exhaustMat = new THREE.MeshStandardMaterial({ color: 0x4a4d52, roughness: 0.45, metalness: 0.8 });

  // ---- 座舱主体（白）与气泡风挡（深色玻璃） ----
  const cabin = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), whiteMat);
  cabin.scale.set(0.6, 0.64, 1.08);
  cabin.position.set(0, 1.4, -0.72);
  root.add(cabin);

  const bubble = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), glassMat);
  bubble.scale.set(0.585, 0.58, 0.88);
  bubble.position.set(0, 1.6, -1.18);
  root.add(bubble);

  // 风挡中柱
  const post = new THREE.Mesh(new THREE.BoxGeometry(0.035, 1.15, 0.04), whiteMat);
  post.position.set(0, 1.62, -1.68);
  post.rotation.x = 0.55;
  root.add(post);

  // ---- 红色腰线：贴座舱弧面的两段折线，尾部上扬接入尾梁细条 ----
  for (const side of [-1, 1] as const) {
    root.add(tubeBetween([side * 0.42, 1.32, -1.6], [side * 0.6, 1.3, -0.75], 0.045, redMat));
    root.add(tubeBetween([side * 0.6, 1.3, -0.75], [side * 0.35, 1.35, 0.1], 0.045, redMat));
    root.add(tubeBetween([side * 0.35, 1.35, 0.1], [side * 0.29, 1.8, 0.6], 0.04, redMat));
    root.add(tubeBetween([side * 0.28, 1.82, 0.5], [side * 0.09, 1.86, 6.7], 0.018, redMat));
  }

  // ---- 发动机舱（旋翼桅杆后方）与排气短管 ----
  const deck = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), whiteMat);
  deck.scale.set(0.34, 0.27, 0.78);
  deck.position.set(0, 2.08, 0.5);
  root.add(deck);
  const fairing = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), whiteMat);
  fairing.scale.set(0.34, 0.4, 0.55);
  fairing.position.set(0, 1.75, 0.45);
  root.add(fairing);
  root.add(tubeBetween([-0.18, 2.22, 0.85], [-0.28, 2.3, 1.22], 0.085, exhaustMat));

  // ---- 尾梁 ----
  const boomGeo = new THREE.CylinderGeometry(0.1, 0.3, 6.55, 14);
  boomGeo.rotateX(Math.PI / 2); // 细端朝 +Z（尾端）
  const boom = new THREE.Mesh(boomGeo, whiteMat);
  boom.position.set(0, 1.78, 3.635);
  root.add(boom);

  // ---- 垂直尾翼（后掠，侧视轮廓挤出） + 尾撬 ----
  const finShape = new THREE.Shape();
  finShape.moveTo(6.35, 1.85);
  finShape.lineTo(6.95, 2.78);
  finShape.lineTo(7.38, 2.72);
  finShape.lineTo(7.55, 1.85);
  finShape.closePath();
  const finGeo = new THREE.ExtrudeGeometry(finShape, { depth: 0.07, bevelEnabled: false });
  finGeo.rotateY(-Math.PI / 2); // shape x -> 世界 z
  finGeo.translate(0.035, 0, 0);
  root.add(new THREE.Mesh(finGeo, whiteMat));
  root.add(tubeBetween([0, 1.7, 7.25], [0, 1.18, 7.62], 0.028, metalMat));

  // ---- 小平尾（尾梁中段偏后） ----
  const hStab = new THREE.Mesh(airfoilSection(1.15, 0.5, 0.05, 0), whiteMat);
  hStab.position.set(0, 2.0, 5.2);
  root.add(hStab);

  // ---- 滑橇起落架：两根弯管滑橇 + 四根支柱 + 两根横管 ----
  for (const side of [-1, 1] as const) {
    root.add(tubeBetween([side * 0.62, 0.055, -1.35], [side * 0.62, 0.055, 1.15], 0.045, metalMat));
    root.add(tubeBetween([side * 0.62, 0.055, -1.35], [side * 0.62, 0.42, -1.95], 0.045, metalMat));
    root.add(tubeBetween([side * 0.4, 0.85, -0.85], [side * 0.62, 0.08, -1.15], 0.035, metalMat));
    root.add(tubeBetween([side * 0.42, 0.85, 0.35], [side * 0.62, 0.08, 0.6], 0.035, metalMat));
  }
  for (const z of [-1.0, 0.5]) {
    root.add(tubeBetween([-0.62, 0.42, z], [0.62, 0.42, z], 0.035, metalMat));
  }

  // ---- 主旋翼（两片桨叶，绕 Y 轴旋转） ----
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.34, 10), metalMat);
  mast.position.set(0, 2.52, 0.15);
  root.add(mast);

  const mainRotor = new THREE.Group();
  mainRotor.position.set(0, 2.68, 0.15);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.14, 12), bladeMat);
  mainRotor.add(hub);
  const hubCap = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), bladeMat);
  hubCap.position.y = 0.08;
  mainRotor.add(hubCap);
  for (const side of [-1, 1] as const) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(4.9, 0.045, 0.33), bladeMat);
    blade.position.set(side * 2.63, 0.04, 0);
    mainRotor.add(blade);
  }
  // 稳定配重杆（与桨叶垂直，两端带配重）
  const stabBar = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.95, 8), metalMat);
  stabBar.rotation.x = Math.PI / 2;
  stabBar.position.y = 0.13;
  mainRotor.add(stabBar);
  for (const z of [-0.44, 0.44]) {
    const weight = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.14, 10), metalMat);
    weight.position.set(0, 0.13, z);
    mainRotor.add(weight);
  }
  root.add(mainRotor);

  // ---- 尾旋翼（尾梁左侧两片，绕 X 轴旋转） ----
  const tailRotor = new THREE.Group();
  tailRotor.position.set(-0.17, 1.92, 7.05);
  const tHub = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.12, 10), bladeMat);
  tHub.rotation.z = Math.PI / 2;
  tailRotor.add(tHub);
  for (const s of [-1, 1] as const) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.8, 0.14), bladeMat);
    blade.position.y = s * 0.43;
    tailRotor.add(blade);
  }
  root.add(tailRotor);

  // 阴影设置
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });

  return {
    root,
    tick(dt, _t, state) {
      if (state.rotors) {
        mainRotor.rotation.y += dt * 9;
        tailRotor.rotation.x += dt * 35;
      }
    },
  };
}
