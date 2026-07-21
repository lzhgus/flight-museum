import * as THREE from 'three';
import type { Annotation, ExhibitModelInstance } from './types';

/**
 * 湾流 G650 远程公务机。
 * 特征：修长圆管机身 + 尖锐机头、每侧 8 个超大椭圆舷窗、
 * 36° 后掠翼带上翘翼梢小翼、T 型尾翼、尾部两侧吊挂发动机。
 * 机头朝 -Z，X 沿翼展；全长 30.4 m，翼展 30.35 m，总高 7.8 m。
 */

export const g650Annotations: Annotation[] = [
  {
    key: 'cockpit',
    name: { zh: '驾驶舱', en: 'Cockpit' },
    desc: {
      zh: '尖锐机头上方是环绕式风挡。G650 配备 PlaneView II 驾驶舱与增强视景系统，最低可在一秒钟内看清跑道。',
      en: 'A wrap-around windshield sits above the sharp nose. The G650 flies with the PlaneView II cockpit and an enhanced vision system.',
    },
    position: [0, 1.6, -11.4],
  },
  {
    key: 'windows',
    name: { zh: '超大椭圆舷窗', en: 'Signature oval windows' },
    desc: {
      zh: '每侧 8 个 71×51 厘米的超大椭圆舷窗，是专用公务机中最大的舷窗；配合同级最低的座舱高度，长途飞行更舒适。',
      en: 'Eight 71×51 cm oval windows per side — the largest on a purpose-built business jet — paired with the lowest cabin altitude in its class.',
    },
    position: [1.8, 0.6, -1.8],
  },
  {
    key: 'fuselage',
    name: { zh: '修长机身', en: 'Slender fuselage' },
    desc: {
      zh: '全长 30.4 米的机身细长优雅，机尾逐渐收细。G650 在 0.85 马赫巡航时航程达 12,964 千米，可从北京直飞纽约。',
      en: 'The 30.4 m fuselage tapers gracefully toward the tail. At Mach 0.85 the G650 covers 12,964 km — Beijing to New York nonstop.',
    },
    position: [-2.1, 0.2, -7.2],
  },
  {
    key: 'swept-wing',
    name: { zh: '36° 后掠翼', en: '36° swept wing' },
    desc: {
      zh: '后掠 36° 的下单翼是高速巡航的关键：后掠延缓激波产生，让 G650 以 0.925 马赫的最大速度逼近音速。',
      en: 'The 36° swept low wing delays shock formation, letting the G650 cruise up to Mach 0.925 — near the speed of sound.',
    },
    position: [7.6, 0.5, 3.4],
  },
  {
    key: 'winglet',
    name: { zh: '翼梢小翼', en: 'Winglet' },
    desc: {
      zh: '翼尖向上翘起的小翼削弱翼尖涡流，降低诱导阻力，为远程航程挤出更多燃油余量。',
      en: 'The upturned canted winglet weakens the tip vortex, cutting induced drag to squeeze more range from every kilogram of fuel.',
    },
    position: [15.2, 1.3, 10.2],
  },
  {
    key: 'engines',
    name: { zh: '尾部发动机', en: 'Aft-mounted engines' },
    desc: {
      zh: '两台罗尔斯·罗伊斯 BR725 涡扇吊挂在后机身两侧，各提供 16,900 磅推力，同时让机翼更干净、客舱更安静。',
      en: 'Two Rolls-Royce BR725 turbofans on the aft fuselage deliver 16,900 lbf each, keeping the wing clean and the cabin quiet.',
    },
    position: [2.9, 0.9, 7.6],
  },
  {
    key: 't-tail',
    name: { zh: 'T 型尾翼', en: 'T-tail' },
    desc: {
      zh: '水平尾翼架在高耸的垂尾顶端，避开机翼与发动机的气流干扰，深失速特性与高速配平效率都更出色。',
      en: 'The horizontal stabilizer caps the tall swept fin, clear of wing and engine wake for efficient trim at high speed.',
    },
    position: [0, 6.7, 12.6],
  },
];

const NOSE_Z = -15.2; // 机头（全长 30.4 m，尾端 +15.2）
const HALF_SPAN = 30.35 / 2;

export function createG650(): ExhibitModelInstance {
  const root = new THREE.Group();
  root.name = 'g650';

  const paintMat = new THREE.MeshStandardMaterial({ color: 0xf5f5f2, roughness: 0.32, metalness: 0.12 });
  const bellyMat = new THREE.MeshStandardMaterial({ color: 0xd9dbde, roughness: 0.45, metalness: 0.1 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x0e1318, roughness: 0.12, metalness: 0.85 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x15181c, roughness: 0.35, metalness: 0.6 });

  // ---- 机身：旋转成型（车削），尖锐机头 -> 等直段 -> 尾锥收细 ----
  // 剖面站点：[距机头距离, 半径]
  const profile: [number, number][] = [
    [0.0, 0.02],
    [0.8, 0.28],
    [2.2, 0.62],
    [3.8, 0.95],
    [5.5, 1.16],
    [7.5, 1.27],
    [9.0, 1.3],
    [20.0, 1.3], // 等直客舱段
    [23.5, 1.26],
    [26.5, 1.08],
    [28.8, 0.78],
    [30.0, 0.42],
    [30.4, 0.05],
  ];
  const lathePoints = profile.map(([s, r]) => new THREE.Vector2(Math.max(r, 0.001), s));
  const fuselageGeo = new THREE.LatheGeometry(lathePoints, 48);
  fuselageGeo.rotateX(Math.PI / 2); // 车削轴 Y -> +Z（机头一端在 z=0）
  fuselageGeo.translate(0, 0, NOSE_Z); // 机头移到 -Z
  const fuselage = new THREE.Mesh(fuselageGeo, paintMat);
  root.add(fuselage);

  // ---- 机腹整流罩（浅灰） ----
  const belly = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18), bellyMat);
  belly.scale.set(1.7, 0.62, 4.6);
  belly.position.set(0, -0.95, 1.2);
  root.add(belly);

  // ---- 驾驶舱风挡（深色玻璃带） ----
  const canopy = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18), glassMat);
  canopy.scale.set(0.86, 0.34, 1.5);
  canopy.position.set(0, 0.46, -11.6);
  canopy.rotation.x = -0.18;
  root.add(canopy);

  // ---- 客舱舷窗：每侧 8 个深色椭圆 ----
  for (const side of [-1, 1] as const) {
    for (let i = 0; i < 8; i++) {
      const win = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), glassMat);
      win.scale.set(0.09, 0.26, 0.19);
      win.position.set(side * 1.28, 0.22, -8.2 + i * 1.62);
      root.add(win);
    }
  }

  // ---- 主机翼（俯视翼形挤出，36° 后掠） ----
  const buildWingShape = (side: 1 | -1) => {
    const s = new THREE.Shape();
    s.moveTo(0, -2.0); // 翼根前缘
    s.lineTo(side * HALF_SPAN, 9.3); // 翼尖前缘
    s.lineTo(side * HALF_SPAN, 10.9); // 翼尖后缘
    s.lineTo(0, 4.5); // 翼根后缘
    s.closePath();
    return s;
  };
  const ailerons: THREE.Object3D[] = [];
  const teSweep = Math.atan((10.9 - 4.5) / HALF_SPAN); // 后缘后掠角
  for (const side of [-1, 1] as const) {
    const geo = new THREE.ExtrudeGeometry(buildWingShape(side), {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.1,
      bevelSize: 0.12,
      bevelSegments: 2,
    });
    geo.rotateX(Math.PI / 2); // 俯视形状放平：shape y -> z
    const wing = new THREE.Mesh(geo, paintMat);
    wing.position.y = -0.55;
    wing.rotation.z = side * 0.035; // 上反角
    root.add(wing);

    // 副翼（外侧后缘，铰链组可动）
    const hinge = new THREE.Group();
    hinge.position.set(side * 10.6, -0.55 + 10.6 * 0.035 + 0.05, 8.95);
    hinge.rotation.y = side > 0 ? -teSweep : Math.PI + teSweep;
    const panel = new THREE.Mesh(new THREE.BoxGeometry(4.3, 0.07, 1.0), paintMat);
    panel.position.z = 0.5; // 铰链在前缘
    hinge.add(panel);
    root.add(hinge);
    ailerons.push(hinge);

    // 翼梢小翼（上翘外倾）
    const winglet = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.75, 1.3), paintMat);
    winglet.position.set(side * (HALF_SPAN - 0.05), -0.55 + HALF_SPAN * 0.035 + 0.75, 10.15);
    winglet.rotation.x = 0.28; // 尖部后掠
    winglet.rotation.z = -side * 0.22; // 外倾
    root.add(winglet);
  }

  // ---- 垂直尾翼（侧视形状挤出，高竖尾带后掠） ----
  const finShape = new THREE.Shape();
  finShape.moveTo(7.0, -0.2); // 前缘根（埋入机身）
  finShape.lineTo(11.7, 6.0); // 前缘顶
  finShape.lineTo(14.1, 6.0); // 后缘顶
  finShape.lineTo(14.9, 0.0); // 后缘根
  finShape.closePath();
  const finGeo = new THREE.ExtrudeGeometry(finShape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.1,
    bevelSegments: 2,
  });
  finGeo.translate(0, 0, -0.07);
  finGeo.rotateY(-Math.PI / 2); // shape x -> +z，厚度 -> x
  const fin = new THREE.Mesh(finGeo, paintMat);
  root.add(fin);

  // ---- 方向舵（垂尾后缘，铰链组可动） ----
  const rudder = new THREE.Group();
  rudder.position.set(0, 3.4, 14.35);
  const rudderPanel = new THREE.Mesh(new THREE.BoxGeometry(0.08, 4.5, 0.85), paintMat);
  rudderPanel.position.z = 0.42; // 铰链在前缘
  rudder.add(rudderPanel);
  root.add(rudder);

  // ---- 水平尾翼（T 尾顶部，带后掠） ----
  const elevators: THREE.Object3D[] = [];
  const stabTeSweep = Math.atan((13.5 - 12.6) / 3.8);
  for (const side of [-1, 1] as const) {
    const s = new THREE.Shape();
    s.moveTo(0, 10.1);
    s.lineTo(side * 3.8, 12.5);
    s.lineTo(side * 3.8, 13.4);
    s.lineTo(0, 12.5);
    s.closePath();
    const geo = new THREE.ExtrudeGeometry(s, {
      depth: 0.09,
      bevelEnabled: true,
      bevelThickness: 0.06,
      bevelSize: 0.08,
      bevelSegments: 2,
    });
    geo.rotateX(Math.PI / 2);
    const stab = new THREE.Mesh(geo, paintMat);
    stab.position.y = 6.0;
    root.add(stab);

    // 升降舵（铰链组可动）
    const hinge = new THREE.Group();
    hinge.position.set(side * 1.95, 6.02, 13.0);
    hinge.rotation.y = side > 0 ? -stabTeSweep : Math.PI + stabTeSweep;
    const panel = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.05, 0.65), paintMat);
    panel.position.z = 0.32;
    hinge.add(panel);
    root.add(hinge);
    elevators.push(hinge);
  }

  // ---- 发动机短舱（后机身两侧） ----
  for (const side of [-1, 1] as const) {
    const nacelle = new THREE.Group();
    nacelle.position.set(side * 1.95, 0.4, 7.4);

    // 进气口唇口（圆头）
    const lip = new THREE.Mesh(new THREE.SphereGeometry(0.72, 20, 14), paintMat);
    lip.scale.set(1, 1, 0.55);
    lip.position.z = -2.1;
    nacelle.add(lip);
    // 主筒身
    const bodyGeo = new THREE.CylinderGeometry(0.7, 0.58, 4.2, 24);
    bodyGeo.rotateX(Math.PI / 2);
    const body = new THREE.Mesh(bodyGeo, paintMat);
    nacelle.add(body);
    // 进气口（深色）
    const intake = new THREE.Mesh(new THREE.CircleGeometry(0.56, 24), darkMat);
    intake.position.z = -2.42;
    intake.rotation.y = Math.PI; // 朝前（-Z）
    nacelle.add(intake);
    // 尾喷口
    const nozzleGeo = new THREE.CylinderGeometry(0.34, 0.5, 0.9, 20);
    nozzleGeo.rotateX(Math.PI / 2);
    const nozzle = new THREE.Mesh(nozzleGeo, darkMat);
    nozzle.position.z = 2.3;
    nacelle.add(nozzle);

    root.add(nacelle);
  }

  // 阴影设置
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });

  return {
    root,
    tick(_dt, t, state) {
      if (state.surfaces) {
        // 副翼差动微摆（滚转配平感）
        ailerons.forEach((a, i) => {
          a.rotation.x = Math.sin(t * 1.1 + i * Math.PI) * 0.07;
        });
        // 升降舵缓慢起伏
        elevators.forEach((e) => {
          e.rotation.x = Math.sin(t * 0.8 + 1.0) * 0.06;
        });
        // 方向舵缓摆
        rudder.rotation.y = Math.sin(t * 0.6) * 0.09;
      } else {
        ailerons.forEach((a) => (a.rotation.x = 0));
        elevators.forEach((e) => (e.rotation.x = 0));
        rudder.rotation.y = 0;
      }
    },
  };
}
