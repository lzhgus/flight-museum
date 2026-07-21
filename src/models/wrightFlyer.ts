import * as THREE from 'three';
import { airfoilSection, propBlade, tubeBetween } from './parts';
import type { LocalText } from '../i18n';

/** 结构标注（位置为模型局部坐标，机头朝 -Z，X 沿翼展） */
export interface Annotation {
  key: string;
  name: LocalText;
  desc: LocalText;
  position: [number, number, number];
}

export const flyerAnnotations: Annotation[] = [
  {
    key: 'wings',
    name: { zh: '双翼机翼', en: 'Biplane wings' },
    desc: {
      zh: '上下两层机翼提供足够升力。翼面以云杉木为骨架、平纹细布蒙皮，翼展 12.3 米。',
      en: 'Two stacked wings provide the lift: spruce frames covered in muslin, spanning 12.3 meters.',
    },
    position: [4.2, 2.78, 0],
  },
  {
    key: 'canard',
    name: { zh: '前置升降舵（鸭翼）', en: 'Forward elevator (canard)' },
    desc: {
      zh: '装在机头前方的双片升降舵，控制俯仰。鸭式布局在失速前会先让机头下坠，更安全。',
      en: 'Twin elevators ahead of the nose control pitch. A canard drops the nose before stalling — a safer layout.',
    },
    position: [0, 1.62, -2.9],
  },
  {
    key: 'propeller',
    name: { zh: '推进式螺旋桨', en: 'Pusher propellers' },
    desc: {
      zh: '两副直径 2.6 米的螺旋桨装在机翼后方，由链条传动且反向旋转，抵消扭矩。',
      en: 'Two 2.6 m propellers behind the wings, chain-driven and counter-rotating to cancel torque.',
    },
    position: [1.55, 2.2, 1.35],
  },
  {
    key: 'engine',
    name: { zh: '12 马力发动机', en: '12 hp engine' },
    desc: {
      zh: '莱特兄弟自制的直列四缸水冷汽油机，铝制曲轴箱，是当时功重比最高的发动机之一。',
      en: 'The brothers’ homemade inline-four, water-cooled, aluminum-crankcase gasoline engine — one of the best power-to-weight ratios of its day.',
    },
    position: [0.5, 1.32, 0.1],
  },
  {
    key: 'skids',
    name: { zh: '滑橇起落架', en: 'Skid undercarriage' },
    desc: {
      zh: '没有机轮——飞机靠两根云杉滑橇在起飞导轨上滑行加速，离轨即升空。',
      en: 'No wheels: the Flyer accelerated on two spruce skids along a launch rail, leaving the rail as it lifted off.',
    },
    position: [-0.9, 0.18, -1.6],
  },
  {
    key: 'wires',
    name: { zh: '张线', en: 'Bracing wires' },
    desc: {
      zh: '纵横交错的钢索把上下翼拉成稳固的整体；其中一组钢索连接飞行员臀部滑架，用来扭转机翼实现滚转操纵。',
      en: 'A web of cables ties the wings into one rigid cell; one set runs to the pilot’s hip cradle to warp the wings for roll control.',
    },
    position: [-3.35, 1.9, 0.7],
  },
  {
    key: 'rudder',
    name: { zh: '双方向舵', en: 'Twin rudders' },
    desc: {
      zh: '尾部两片垂直方向舵控制偏航，与机翼扭曲联动，实现协调转弯。',
      en: 'Twin vertical rudders steer yaw, linked with the wing warping for coordinated turns.',
    },
    position: [0, 2.35, 2.8],
  },
  {
    key: 'pilot',
    name: { zh: '飞行员', en: 'The pilot' },
    desc: {
      zh: '飞行员俯卧在下翼左侧，以减小阻力；身体左右移动即可带动滑架操纵飞机。',
      en: 'The pilot lay prone on the lower left wing to cut drag, shifting his hips to work the cradle and fly the machine.',
    },
    position: [-0.45, 1.34, -0.3],
  },
];

export interface FlyerModel {
  root: THREE.Group;
  /** 双螺旋桨（绕各自 Z 轴反向旋转） */
  props: THREE.Object3D[];
  /** 前置升降舵（绕 X 轴俯仰） */
  canard: THREE.Object3D;
  /** 双方向舵（绕 Y 轴偏转） */
  rudders: THREE.Object3D[];
  /** 左右外翼段（绕 X 轴扭转，演示机翼扭曲） */
  wingTips: { left: THREE.Object3D; right: THREE.Object3D };
  /** 全部张线网格（用于高亮开关） */
  wires: THREE.Mesh[];
}

const LOWER_WING_Y = 1.0;
const UPPER_WING_Y = 2.75;
const SPAN = 12.3;
const CHORD = 2.0;
const TIP_START = 4.9; // 外翼段起点（|x| 超过此值属于可扭转翼尖）

export function createWrightFlyer(options: { rail?: boolean } = {}): FlyerModel {
  const { rail: withRail = true } = options;
  const root = new THREE.Group();
  root.name = 'wright-flyer';

  const fabricMat = new THREE.MeshStandardMaterial({
    color: 0xf2ead2,
    roughness: 0.92,
    metalness: 0,
    side: THREE.DoubleSide,
  });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x9c7a4e, roughness: 0.65 });
  const woodDarkMat = new THREE.MeshStandardMaterial({ color: 0x6f5233, roughness: 0.7 });
  const propMat = new THREE.MeshStandardMaterial({ color: 0xa8793f, roughness: 0.55 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x6b7076, roughness: 0.4, metalness: 0.75 });
  const wireMat = new THREE.MeshStandardMaterial({
    color: 0x3f4449,
    roughness: 0.35,
    metalness: 0.8,
    emissive: 0x000000,
  });

  const wires: THREE.Mesh[] = [];
  const addWire = (a: [number, number, number], b: [number, number, number], r = 0.008) => {
    const w = tubeBetween(a, b, r, wireMat);
    wires.push(w);
    root.add(w);
  };
  const addStrut = (a: [number, number, number], b: [number, number, number], r = 0.035, mat = woodMat) => {
    const s = tubeBetween(a, b, r, mat);
    root.add(s);
    return s;
  };

  // ---- 机翼：中段 + 左右外翼段（外翼段挂在铰链组上，可演示扭转） ----
  const centerSpan = TIP_START * 2;
  for (const y of [LOWER_WING_Y, UPPER_WING_Y]) {
    const center = new THREE.Mesh(airfoilSection(centerSpan, CHORD, 0.14, 0.06), fabricMat);
    center.position.y = y;
    root.add(center);
  }
  const tipSpan = SPAN / 2 - TIP_START;
  const wingTips = {} as { left: THREE.Object3D; right: THREE.Object3D };
  for (const side of [-1, 1] as const) {
    const hinge = new THREE.Group();
    hinge.position.x = side * TIP_START;
    for (const y of [LOWER_WING_Y, UPPER_WING_Y]) {
      const tip = new THREE.Mesh(airfoilSection(tipSpan, CHORD, 0.14, 0.06), fabricMat);
      tip.position.set(side * tipSpan / 2, y - 0, 0);
      hinge.add(tip);
      // 外翼段端部支柱
      addStrut([side * (SPAN / 2 - 0.25), LOWER_WING_Y + 0.05, -0.7], [side * (SPAN / 2 - 0.25), UPPER_WING_Y - 0.05, -0.7], 0.03);
      addStrut([side * (SPAN / 2 - 0.25), LOWER_WING_Y + 0.05, 0.7], [side * (SPAN / 2 - 0.25), UPPER_WING_Y - 0.05, 0.7], 0.03);
    }
    root.add(hinge);
    wingTips[side < 0 ? 'left' : 'right'] = hinge;
  }

  // ---- 翼间支柱与张线 ----
  const stations = [0.95, 2.15, 3.35, 4.55];
  for (const x of stations.flatMap((s) => [s, -s])) {
    for (const z of [-0.7, 0.7]) {
      addStrut([x, LOWER_WING_Y + 0.03, z], [x, UPPER_WING_Y - 0.03, z]);
    }
  }
  // 每个翼隔间的前后平面各一组 X 形张线
  const bays: [number, number][] = [];
  const sorted = [...stations.map((s) => -s).reverse(), 0, ...stations];
  for (let i = 0; i < sorted.length - 1; i++) bays.push([sorted[i], sorted[i + 1]]);
  for (const [x1, x2] of bays) {
    for (const z of [-0.7, 0.7]) {
      addWire([x1, LOWER_WING_Y + 0.05, z], [x2, UPPER_WING_Y - 0.05, z]);
      addWire([x1, UPPER_WING_Y - 0.05, z], [x2, LOWER_WING_Y + 0.05, z]);
    }
  }

  // ---- 滑橇起落架 ----
  for (const x of [-0.9, 0.9]) {
    // 水平段
    const skid = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 3.6), woodMat);
    skid.position.set(x, 0.14, 0);
    root.add(skid);
    // 前段上翘
    const nose = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 1.0), woodMat);
    nose.position.set(x, 0.34, -2.1);
    nose.rotation.x = THREE.MathUtils.degToRad(-22);
    root.add(nose);
    // 滑橇与下翼之间的竖撑
    for (const z of [-0.9, 0.3, 1.1]) {
      addStrut([x, 0.2, z], [x, LOWER_WING_Y - 0.05, z], 0.03);
    }
  }

  // ---- 前置升降舵（鸭翼） ----
  const canard = new THREE.Group();
  canard.position.set(0, 1.3, -2.9);
  for (const dy of [-0.22, 0.22]) {
    const surface = new THREE.Mesh(airfoilSection(1.9, 0.85, 0.08, 0.02), fabricMat);
    surface.position.y = dy;
    canard.add(surface);
  }
  for (const x of [-0.6, 0.6]) {
    const s = tubeBetween([x, -0.25, 0], [x, 0.25, 0], 0.025, woodMat);
    canard.add(s);
  }
  root.add(canard);
  // 鸭翼撑杆：从下翼前梁向前下方伸出
  for (const x of [-0.55, 0.55]) {
    addStrut([x, LOWER_WING_Y, -0.75], [x * 1.1, 1.3, -2.9], 0.028);
    addStrut([x, LOWER_WING_Y - 0.75, -0.5], [x * 1.1, 1.12, -2.85], 0.024);
  }

  // ---- 尾部撑杆与双方向舵 ----
  const rudders: THREE.Object3D[] = [];
  for (const side of [-1, 1] as const) {
    addStrut([side * 0.55, LOWER_WING_Y + 0.02, 0.9], [side * 0.42, 1.55, 2.7], 0.026);
    addStrut([side * 0.55, UPPER_WING_Y - 0.02, 0.9], [side * 0.42, 2.45, 2.7], 0.026);
    addStrut([side * 0.42, 1.55, 2.7], [side * 0.42, 2.45, 2.7], 0.024);
    const rudder = new THREE.Group();
    rudder.position.set(side * 0.42, 2.0, 2.62);
    const vane = new THREE.Mesh(new THREE.BoxGeometry(0.045, 1.35, 0.62), fabricMat);
    vane.position.z = 0.31; // 铰链在前缘
    rudder.add(vane);
    root.add(rudder);
    rudders.push(rudder);
  }

  // ---- 发动机与散热器（下翼右侧） ----
  const engine = new THREE.Group();
  engine.position.set(0.5, LOWER_WING_Y + 0.14, 0.1);
  const block = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.3, 0.42), metalMat);
  engine.add(block);
  const radiator = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.42, 0.06), metalMat);
  radiator.position.set(0, 0.12, -0.3);
  engine.add(radiator);
  const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.34, 12), woodDarkMat);
  tank.rotation.z = Math.PI / 2;
  tank.position.set(0, 0.24, 0.08);
  engine.add(tank);
  root.add(engine);

  // ---- 双螺旋桨（推进式，反向旋转） + 传动链条 ----
  const props: THREE.Object3D[] = [];
  for (const side of [-1, 1] as const) {
    const prop = new THREE.Group();
    prop.position.set(side * 1.55, 1.9, 1.18);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.18, 12), metalMat);
    hub.rotation.x = Math.PI / 2;
    prop.add(hub);
    // 历史上飞行者一号使用双叶螺旋桨
    const b1 = propBlade(1.28, propMat);
    const b2 = propBlade(1.28, propMat);
    b2.rotation.z = Math.PI;
    prop.add(b1, b2);
    root.add(prop);
    props.push(prop);
    // 链条：发动机 -> 螺旋桨轴
    addWire([0.55, 1.25, 0.35], [side * 1.55, 1.9, 1.1], 0.02);
    addWire([0.45, 1.15, 0.42], [side * 1.55, 1.82, 1.16], 0.02);
  }

  // ---- 飞行员（俯卧在下翼左侧） ----
  const pilot = new THREE.Group();
  pilot.position.set(-0.5, LOWER_WING_Y + 0.1, -0.05);
  const clothMat = new THREE.MeshStandardMaterial({ color: 0x4a4038, roughness: 0.85 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xd9b08c, roughness: 0.7 });
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, 0.6, 6, 12), clothMat);
  torso.rotation.x = Math.PI / 2;
  torso.position.z = 0.15;
  pilot.add(torso);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12), skinMat);
  head.position.set(0, 0.03, -0.35);
  pilot.add(head);
  for (const x of [-0.14, 0.14]) {
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.34, 4, 8), clothMat);
    arm.rotation.x = Math.PI / 2;
    arm.position.set(x, -0.04, -0.3);
    pilot.add(arm);
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.5, 4, 8), clothMat);
    leg.rotation.x = Math.PI / 2;
    leg.position.set(x * 0.6, -0.02, 0.62);
    pilot.add(leg);
  }
  root.add(pilot);
  // 臀部滑架轨道
  addStrut([-0.85, LOWER_WING_Y + 0.03, 0.25], [-0.15, LOWER_WING_Y + 0.03, 0.25], 0.015, metalMat);

  // ---- 起飞导轨 ----
  if (withRail) {
    const railMat = new THREE.MeshStandardMaterial({ color: 0xb99a6f, roughness: 0.8 });
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, 9), railMat);
    rail.position.set(0, 0.03, 0.6);
    root.add(rail);
  }

  // 阴影设置
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });

  return { root, props, canard, rudders, wingTips, wires };
}
