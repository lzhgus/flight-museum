import * as THREE from 'three';
import type { Annotation, ExhibitModelInstance } from './types';

/**
 * 安-124"鲁斯兰"巨型货机。
 * 标志特征：巨型圆筒机身、上翻式机头舱门、高置后掠翼、四台 D-18T、高大尾翼、机身两侧起落架鼓包。
 * 机头朝 -Z，X 沿翼展，单位米。
 */

export const an124Annotations: Annotation[] = [
  {
    key: 'visor',
    name: { zh: '上翻式机头舱门', en: 'Nose visor door' },
    desc: {
      zh: '整个机头向上翻开，超大型货物可以从机头直接驶入货舱——这是安-124 最具辨识度的装货方式。',
      en: 'The entire nose swings upward so outsize cargo drives straight into the hold — the An-124’s signature loading trick.',
    },
    position: [0, 3, -31],
  },
  {
    key: 'hold',
    name: { zh: '巨型货舱', en: 'Giant cargo hold' },
    desc: {
      zh: '货舱长 36.5 米、宽 6.4 米、高 4.4 米，容积超过 1000 立方米，可装载 150 吨货物——从卫星到列车车厢。',
      en: 'The hold measures 36.5 × 6.4 × 4.4 m — over 1,000 m³ — and swallows up to 150 tonnes, from satellites to rail cars.',
    },
    position: [3.5, 0, -5],
  },
  {
    key: 'wing',
    name: { zh: '高置后掠翼', en: 'High-mounted swept wing' },
    desc: {
      zh: '机翼高高架在机背之上，翼展 73.3 米。上单翼布局让货舱地板可以贴地，方便重型装备进出。',
      en: 'The 73.3 m wing rides high on the back, keeping the cargo floor close to the ground for easy loading of heavy vehicles.',
    },
    position: [16, 4.4, 2],
  },
  {
    key: 'engines',
    name: { zh: '四台 D-18T', en: 'Four D-18T engines' },
    desc: {
      zh: '四台进步 D-18T 大涵道比涡扇发动机，每台推力约 23 吨，是苏联时代最先进的民用大推力发动机。',
      en: 'Four Progress D-18T high-bypass turbofans, each delivering about 23 tonnes of thrust — the most advanced large Soviet civil engines of their era.',
    },
    position: [8, 1.2, -2.5],
  },
  {
    key: 'tail',
    name: { zh: '高大尾翼', en: 'Towering tail' },
    desc: {
      zh: '垂尾顶端离地 20.78 米，相当于七层楼。高置平尾避开机翼尾流，保证装载状态下的操纵效能。',
      en: 'The fin top stands 20.78 m — a seven-story building. The high-set stabilizer stays clear of wing wake for control authority when fully loaded.',
    },
    position: [0, 12, 30],
  },
  {
    key: 'gear',
    name: { zh: '多轮起落架鼓包', en: 'Multi-bogey gear fairings' },
    desc: {
      zh: '机身两侧的长鼓包里藏着 24 个机轮的多小车式起落架，还能"跪下"降低货舱地板，配合机头舱门装卸。',
      en: 'The long side fairings hide 24 wheels in multi-bogey gears, which can kneel to lower the cargo floor during loading.',
    },
    position: [4.6, -2.6, 6],
  },
];

const R = 3.3; // 机身半径

/** 后掠翼/平尾的俯视平面挤出：sign=1 右翼（+X），sign=-1 左翼 */
function planformPanel(
  rootChord: number,
  tipChord: number,
  span: number,
  sweep: number,
  thickness: number,
  mat: THREE.Material,
  sign: 1 | -1,
): THREE.Mesh {
  // 俯视形状：x = 展向，y = 弦向（后缘为 +y）
  const shape = new THREE.Shape();
  shape.moveTo(0, -rootChord / 2);
  shape.lineTo(0, rootChord / 2);
  shape.lineTo(sign * span, sweep + tipChord / 2);
  shape.lineTo(sign * span, sweep - tipChord / 2);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: thickness * 0.4,
    bevelSize: 0.3,
    bevelSegments: 2,
  });
  geo.rotateX(Math.PI / 2); // 弦向 y -> z（后缘 +z），厚度 -> y
  return new THREE.Mesh(geo, mat);
}

export function createAn124(): ExhibitModelInstance {
  const root = new THREE.Group();
  root.name = 'an124';

  const bodyMat = new THREE.MeshStandardMaterial({ color: 0xf2f2ef, roughness: 0.6, metalness: 0.05 });
  const bodyDoubleMat = new THREE.MeshStandardMaterial({
    color: 0xf2f2ef,
    roughness: 0.6,
    metalness: 0.05,
    side: THREE.DoubleSide, // 车削件无盖面，双面渲染避免接缝看穿
  });
  const grayMat = new THREE.MeshStandardMaterial({ color: 0xd9dde2, roughness: 0.7 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1a1e24, roughness: 0.35, metalness: 0.5 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x10151c, roughness: 0.15, metalness: 0.85 });
  const intakeMat = new THREE.MeshStandardMaterial({ color: 0x14161a, roughness: 0.4, metalness: 0.6 });

  // ---- 机身（车削轮廓）：从机头舱门接口（z=-24）到尾锥 ----
  const fuselageGeo = new THREE.LatheGeometry(
    [
      new THREE.Vector2(R * 0.98, -24.05),
      new THREE.Vector2(R, -20),
      new THREE.Vector2(R, 16),
      new THREE.Vector2(R * 0.92, 24),
      new THREE.Vector2(R * 0.6, 31),
      new THREE.Vector2(R * 0.25, 34),
      new THREE.Vector2(0.01, 34.55),
    ],
    28,
  );
  fuselageGeo.rotateX(Math.PI / 2); // 车削轴 y -> z
  root.add(new THREE.Mesh(fuselageGeo, bodyDoubleMat));
  // 舱门接口处的舱体端盖
  const bulkhead = new THREE.Mesh(new THREE.CircleGeometry(R * 0.98, 28), grayMat);
  bulkhead.position.z = -24.05;
  bulkhead.rotation.y = Math.PI;
  root.add(bulkhead);

  // ---- 机头舱门（visor）：前段独立铰链组，绕前上方横轴上翻 ----
  const visor = new THREE.Group();
  visor.position.set(0, R * 0.85, -24.1); // 铰链在机头段顶部
  const visorGeo = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.01, -34.55),
      new THREE.Vector2(R * 0.55, -33),
      new THREE.Vector2(R * 0.9, -29.5),
      new THREE.Vector2(R * 0.98, -25.5),
      new THREE.Vector2(R * 0.98, -24.05),
    ],
    28,
  );
  visorGeo.rotateX(Math.PI / 2);
  visorGeo.translate(0, -R * 0.85, 24.1); // 顶点转换到铰链局部坐标
  visor.add(new THREE.Mesh(visorGeo, bodyDoubleMat));
  // 驾驶舱风挡（贴在 visor 上部）
  const windshield = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), glassMat);
  windshield.scale.set(1.5, 0.7, 1.8);
  windshield.position.set(0, -0.35, -5.8);
  visor.add(windshield);
  root.add(visor);

  // ---- 高置后掠翼 ----
  const WING_Y = R * 0.95;
  for (const sign of [-1, 1] as const) {
    const wing = planformPanel(13, 4, 36.65, 7.5, 0.55, grayMat, sign);
    wing.position.set(0, WING_Y, -8);
    root.add(wing);
  }
  // 翼身整流罩（机背鼓包）
  const fairing = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), bodyMat);
  fairing.scale.set(4.2, 1.7, 11);
  fairing.position.set(0, R * 0.9, -1.5);
  root.add(fairing);

  // ---- 四台 D-18T 发动机 ----
  const fans: THREE.Object3D[] = [];
  for (const side of [-1, 1] as const) {
    for (const [ex, ez] of [
      [8.5, -5.5],
      [17, -1],
    ] as const) {
      const pod = new THREE.Group();
      pod.position.set(side * ex, WING_Y - 3.1, ez);
      const nacelle = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.35, 5.6, 20), bodyMat);
      nacelle.rotation.x = Math.PI / 2;
      pod.add(nacelle);
      const lip = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.22, 10, 24), bodyMat);
      lip.position.z = -2.8;
      pod.add(lip);
      const inlet = new THREE.Mesh(new THREE.CircleGeometry(1.35, 20), intakeMat);
      inlet.position.z = -2.75;
      pod.add(inlet);
      // 风扇盘
      const fan = new THREE.Group();
      fan.position.z = -2.7;
      for (let i = 0; i < 10; i++) {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.15, 0.04), grayMat);
        blade.position.y = 0.62;
        const arm = new THREE.Group();
        arm.rotation.z = (i / 10) * Math.PI * 2;
        arm.add(blade);
        fan.add(arm);
      }
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.8, 12), grayMat);
      cone.rotation.x = -Math.PI / 2;
      fan.add(cone);
      pod.add(fan);
      fans.push(fan);
      const nozzle = new THREE.Mesh(new THREE.ConeGeometry(0.7, 1.6, 16), darkMat);
      nozzle.rotation.x = Math.PI / 2;
      nozzle.position.z = 3.2;
      pod.add(nozzle);
      root.add(pod);
    }
  }

  // ---- 尾翼：高大竖尾 + 高置平尾 ----
  const finShape = new THREE.Shape();
  // 侧视形状：x = 纵向（前缘 -x），y = 高度
  finShape.moveTo(-4.5, 0);
  finShape.lineTo(4.5, 0.3);
  finShape.lineTo(1.6, 12.5);
  finShape.lineTo(-1.2, 12.8);
  finShape.lineTo(-3.2, 8);
  finShape.closePath();
  const finGeo = new THREE.ExtrudeGeometry(finShape, { depth: 0.5, bevelEnabled: false });
  finGeo.translate(0, 0, -0.25);
  const fin = new THREE.Mesh(finGeo, bodyMat);
  fin.position.set(0, 2.0, 28);
  root.add(fin);
  // 高置平尾（竖尾中上部）
  for (const sign of [-1, 1] as const) {
    const stab = planformPanel(5, 2.2, 11, 3, 0.35, grayMat, sign);
    stab.position.set(0, 12.8, 31.5);
    root.add(stab);
  }

  // ---- 起落架鼓包（机身两侧长条整流罩，安-124 的侧面标志） ----
  for (const side of [-1, 1] as const) {
    const sponson = new THREE.Mesh(new THREE.CapsuleGeometry(1.1, 16, 6, 12), grayMat);
    sponson.rotation.x = Math.PI / 2;
    sponson.position.set(side * 4.15, -2.4, 6);
    root.add(sponson);
  }

  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });

  // ---- 动画 ----
  let visorAngle = 0;
  return {
    root,
    tick(dt, _t, state) {
      if (state.fans) {
        for (const fan of fans) fan.rotation.z -= dt * 26;
      }
      // 机头舱门阻尼开合
      const target = state.visor ? 1.05 : 0;
      visorAngle += (target - visorAngle) * Math.min(dt * 2.5, 1);
      visor.rotation.x = -visorAngle;
    },
  };
}
