import * as THREE from 'three';
import type { Annotation, ExhibitModelInstance } from './types';

/**
 * 波音 747-400 宽体远程客机：双层"驼峰"机头 + 四台翼下吊挂涡扇。
 * 真机数据：机长 70.66 m，翼展 64.44 m，机高 19.41 m，机翼后掠 37.5°。
 * 模型按真实米数建模，机头朝 -Z，X 沿翼展，机身轴线在 y=0。
 */

export const b747Annotations: Annotation[] = [
  {
    key: 'upper-deck',
    name: { zh: '上层客舱"驼峰"', en: 'Upper-deck hump' },
    desc: {
      zh: '747 最醒目的标志：驾驶舱位于机头之上，其后延伸出一段上层客舱。这一布局源自 1960 年代"机头可掀开装货"的货运设计，让 747 一眼可辨。',
      en: 'The 747’s signature hump: the cockpit sits above the nose with an upper deck stretching behind it — a legacy of its 1960s nose-loading freighter design.',
    },
    position: [0, 5.2, -20],
  },
  {
    key: 'cockpit',
    name: { zh: '驾驶舱', en: 'Flight deck' },
    desc: {
      zh: '驾驶舱高踞机头上方、主甲板之前，风挡由十块玻璃组成。两名飞行员（现代 747-400 取消了飞行工程师）在这里获得超越机头的视野。',
      en: 'Perched above and ahead of the main deck behind a ten-panel windshield, the flight deck gives the two-pilot crew a view over the nose.',
    },
    position: [0, 4.8, -30.5],
  },
  {
    key: 'widebody',
    name: { zh: '宽体机身', en: 'Wide-body fuselage' },
    desc: {
      zh: '机身宽 6.5 米，客舱内有两条走道、最多可并排十座——747 是世界上第一种宽体（双通道）客机，载客量一度超过 400 人。',
      en: 'The 6.5 m-wide cabin seats ten abreast with twin aisles: the 747 was the world’s first wide-body airliner, carrying over 400 passengers.',
    },
    position: [0, 1.2, 10],
  },
  {
    key: 'engines',
    name: { zh: '四发布局', en: 'Four engines' },
    desc: {
      zh: '四台大涵道比涡扇发动机（普惠 PW4000 / 通用 CF6 / 罗罗 RB211 可选）吊挂在机翼下方，每台推力约 25 吨，总推力把 400 吨的机身送上万米高空。',
      en: 'Four high-bypass turbofans (PW4000, CF6 or RB211) hang under the wings, each delivering about 25 tonnes of thrust to lift a 400-tonne airframe.',
    },
    position: [7.8, -3.6, -6],
  },
  {
    key: 'swept-wing',
    name: { zh: '37.5° 后掠翼', en: '37.5° swept wing' },
    desc: {
      zh: '下单翼后掠 37.5°，让巡航速度达到 0.85 马赫。机翼内油箱可装 17 万升燃油，支撑超过 13000 公里的航程。',
      en: 'The low wing sweeps back 37.5° for Mach 0.85 cruise, and its tanks hold 170,000 litres of fuel for ranges beyond 13,000 km.',
    },
    position: [18, -0.6, 4],
  },
  {
    key: 'winglet',
    name: { zh: '翼梢小翼', en: 'Winglet' },
    desc: {
      zh: '747-400 与早期型号最明显的区别：翼尖向上翘起的小翼。它削弱翼尖涡流、降低诱导阻力，远程飞行可省油约 3%。',
      en: 'The clearest -400 giveaway: upturned winglets that weaken wingtip vortices and cut fuel burn by about 3% on long sectors.',
    },
    position: [32.2, 2.6, 14.5],
  },
  {
    key: 'tailplane',
    name: { zh: '水平尾翼', en: 'Horizontal stabilizer' },
    desc: {
      zh: '翼展 22 米的水平尾翼本身就有许多客机机翼那么大；747-400 还在垂尾根部内藏配平油箱，用燃油移动重心以优化巡航油耗。',
      en: 'At 22 m span the tailplane dwarfs many airliner wings; the -400 even hides a trim tank in the tail, shifting fuel to fine-tune the center of gravity.',
    },
    position: [7, 1.8, 31],
  },
];

// ---- 尺寸常量（米） ----
const FUSE_R = 3.25; // 机身半径（宽 6.5 m）
const NOSE_Z = -35.33; // 机头
const TAIL_Z = 35.33; // 机尾
const HALF_SPAN = 32.22;
const SWEEP_TAN = Math.tan(THREE.MathUtils.degToRad(37.5)); // ≈0.767
const WING_ROOT_LE = -12; // 翼根前缘 z
const WING_ROOT_CHORD = 14;
const WING_TIP_CHORD = 3.3;
const DIHEDRAL = 0.07; // 上反角（弧度）
const WING_Y = -1.3; // 机翼安装高度（下单翼）

export function createB747(): ExhibitModelInstance {
  const root = new THREE.Group();
  root.name = 'b747-400';

  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf5f5f3, roughness: 0.5, metalness: 0.15 });
  const greyMat = new THREE.MeshStandardMaterial({ color: 0xd9dde2, roughness: 0.55, metalness: 0.2 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1a1d20, roughness: 0.35, metalness: 0.6 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x10151c, roughness: 0.15, metalness: 0.85 });
  const bladeMat = new THREE.MeshStandardMaterial({ color: 0x4c5257, roughness: 0.3, metalness: 0.8 });

  // ---- 机身：车削轮廓（圆管 + 圆滑机头 + 上翘尾锥） ----
  const profile: [number, number][] = [
    // [半径, 沿轴位置 z]
    [0.08, NOSE_Z],
    [1.15, -34.2],
    [2.15, -32.2],
    [2.85, -29.5],
    [FUSE_R, -25],
    [FUSE_R, 10],
    [3.1, 18],
    [2.7, 25],
    [2.1, 30],
    [1.35, 33.5],
    [0.45, TAIL_Z],
  ];
  const lathePoints = profile.map(([r, z]) => new THREE.Vector2(r, z));
  const fuseGeo = new THREE.LatheGeometry(lathePoints, 40);
  fuseGeo.rotateX(Math.PI / 2); // 车削轴 Y -> 模型 Z，机头朝 -Z
  const fuselage = new THREE.Mesh(fuseGeo, whiteMat);
  root.add(fuselage);

  // ---- 上层客舱"驼峰"：机头背部隆起，向后延伸到机翼前方 ----
  const hump = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), whiteMat);
  hump.scale.set(2.72, 2.3, 9.8);
  hump.position.set(0, 2.35, -21);
  root.add(hump);

  // 驼峰为椭球面，表面点按 (x/2.72)² + ((y-2.35)/2.3)² + ((z+21)/9.8)² = 1 计算
  const humpSurfaceX = (y: number, z: number): number | null => {
    const f = 1 - ((y - 2.35) / 2.3) ** 2 - ((z + 21) / 9.8) ** 2;
    return f > 0 ? 2.72 * Math.sqrt(f) : null;
  };

  // ---- 驾驶舱风挡（深色，贴合驼峰前缘） ----
  const windshield = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.85, 0.25), glassMat);
  windshield.position.set(0, 3.15, -29.9);
  windshield.rotation.x = THREE.MathUtils.degToRad(-55);
  root.add(windshield);
  // 侧风挡
  for (const side of [-1, 1] as const) {
    const sideGlass = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.75, 1.3), glassMat);
    sideGlass.position.set(side * 1.55, 3.0, -28.9);
    sideGlass.rotation.y = side * THREE.MathUtils.degToRad(35);
    root.add(sideGlass);
  }

  // ---- 上层客舱舷窗：驼峰两侧各一排小窗（贴在椭球面上） ----
  const winGeo = new THREE.BoxGeometry(0.1, 0.42, 0.62);
  for (const side of [-1, 1] as const) {
    for (let i = 0; i < 8; i++) {
      const z = -27.5 + i * 2.0;
      const sx = humpSurfaceX(3.35, z);
      if (sx === null) continue;
      const win = new THREE.Mesh(winGeo, glassMat);
      win.position.set(side * (sx + 0.02), 3.35, z);
      root.add(win);
    }
  }
  // ---- 主甲板舷窗带 ----
  for (const side of [-1, 1] as const) {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.4, 33), glassMat);
    strip.position.set(side * (FUSE_R + 0.01), 1.05, -5);
    root.add(strip);
  }

  // ---- 翼身整流罩（机腹"独木舟"鼓包） ----
  const fairing = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), greyMat);
  fairing.scale.set(2.9, 1.7, 10.5);
  fairing.position.set(0, -2.5, -2);
  root.add(fairing);

  // ---- 机翼：左右两段平面形状挤出，37.5° 后掠 + 上反 ----
  const wingHalf = (side: 1 | -1): THREE.BufferGeometry => {
    const tipLE = WING_ROOT_LE + SWEEP_TAN * HALF_SPAN;
    const s = new THREE.Shape();
    s.moveTo(0, WING_ROOT_LE);
    s.lineTo(side * HALF_SPAN, tipLE);
    s.lineTo(side * HALF_SPAN, tipLE + WING_TIP_CHORD);
    s.lineTo(0, WING_ROOT_LE + WING_ROOT_CHORD);
    s.closePath();
    const geo = new THREE.ExtrudeGeometry(s, {
      depth: 0.85,
      bevelEnabled: true,
      bevelThickness: 0.25,
      bevelSize: 0.3,
      bevelSegments: 2,
    });
    geo.rotateX(Math.PI / 2); // 俯视形状放平：shape y -> z
    return geo;
  };
  const tipLEZ = WING_ROOT_LE + SWEEP_TAN * HALF_SPAN;
  for (const side of [-1, 1] as const) {
    const wing = new THREE.Mesh(wingHalf(side), greyMat);
    wing.position.y = WING_Y;
    wing.rotation.z = side * DIHEDRAL;
    root.add(wing);
  }
  const wingTipY = (x: number) => WING_Y - 0.85 + Math.abs(x) * DIHEDRAL;

  // ---- 翼梢小翼（747-400 标志：上翘翼尖，略向外倾） ----
  for (const side of [-1, 1] as const) {
    const s = new THREE.Shape();
    // 侧视轮廓：弦向 x = 模型 z，高度 y
    s.moveTo(tipLEZ + 0.4, 0);
    s.lineTo(tipLEZ + WING_TIP_CHORD - 0.3, 0);
    s.lineTo(tipLEZ + WING_TIP_CHORD - 1.1, 2.1);
    s.lineTo(tipLEZ + 1.7, 2.1);
    s.closePath();
    const geo = new THREE.ExtrudeGeometry(s, { depth: 0.28, bevelEnabled: false });
    geo.translate(0, 0, -0.14);
    geo.rotateY(-Math.PI / 2); // shape x -> 模型 z，挤出方向 -> 模型 x
    const winglet = new THREE.Mesh(geo, greyMat);
    winglet.position.set(side * (HALF_SPAN - 0.1), wingTipY(HALF_SPAN) + 0.1, 0);
    winglet.rotation.z = side * THREE.MathUtils.degToRad(-12); // 外倾
    root.add(winglet);
  }

  // ---- 四台发动机吊舱（每翼两台）：短舱 + 进气口唇环 + 风扇盘 + 尾锥 + 挂架 ----
  const fans: THREE.Object3D[] = [];
  const bladeGeo = new THREE.BoxGeometry(0.2, 1.05, 0.06);
  bladeGeo.translate(0, 0.68, 0); // 叶片从轴心向外
  const engineXs = [7.8, 15.6];
  for (const side of [-1, 1] as const) {
    for (const ex of engineXs) {
      const x = side * ex;
      const leZ = WING_ROOT_LE + SWEEP_TAN * ex;
      const nacelle = new THREE.Group();
      nacelle.position.set(x, wingTipY(ex) - 1.55, leZ + 0.6);

      // 短舱圆筒（前粗后细）
      const bodyGeo = new THREE.CylinderGeometry(1.12, 1.38, 5.2, 24);
      bodyGeo.rotateX(Math.PI / 2); // 轴向 -> z，前缘朝 -z
      const body = new THREE.Mesh(bodyGeo, whiteMat);
      nacelle.add(body);
      // 进气口唇环
      const lip = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.16, 10, 24), greyMat);
      lip.position.z = -2.6;
      nacelle.add(lip);
      // 深色进气口
      const intake = new THREE.Mesh(new THREE.CircleGeometry(1.22, 24), darkMat);
      intake.position.z = -2.45;
      intake.rotation.y = Math.PI;
      nacelle.add(intake);
      // 风扇盘（可旋转）：10 叶片 + 整流锥
      const fan = new THREE.Group();
      fan.position.z = -2.2;
      for (let i = 0; i < 10; i++) {
        const blade = new THREE.Mesh(bladeGeo, bladeMat);
        blade.rotation.z = (i / 10) * Math.PI * 2;
        fan.add(blade);
      }
      const spinner = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.7, 12), greyMat);
      spinner.rotation.x = -Math.PI / 2;
      fan.add(spinner);
      nacelle.add(fan);
      fans.push(fan);
      // 尾喷锥
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.6, 16), darkMat);
      cone.rotation.x = Math.PI / 2;
      cone.position.z = 3.1;
      nacelle.add(cone);
      // 挂架
      const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.55, 2.0, 3.2), greyMat);
      pylon.position.set(0, 1.6, 0.4);
      nacelle.add(pylon);

      root.add(nacelle);
    }
  }

  // ---- 垂直尾翼：后掠，顶部平直 ----
  {
    const s = new THREE.Shape();
    // 侧视轮廓：x = 模型 z，y = 高度
    s.moveTo(20.5, 2.4);
    s.lineTo(30.5, 12.85); // 前缘顶点（含上反后总高约 19.4 m）
    s.lineTo(34.6, 12.85);
    s.lineTo(35.1, 2.8);
    s.closePath();
    const geo = new THREE.ExtrudeGeometry(s, {
      depth: 0.6,
      bevelEnabled: true,
      bevelThickness: 0.12,
      bevelSize: 0.12,
      bevelSegments: 2,
    });
    geo.translate(0, 0, -0.3);
    geo.rotateY(-Math.PI / 2);
    const fin = new THREE.Mesh(geo, whiteMat);
    root.add(fin);
  }

  // ---- 水平尾翼：左右两段后掠平面 ----
  const TAIL_ROOT_LE = 24.5;
  const TAIL_HALF_SPAN = 11.07;
  const tailHalf = (side: 1 | -1): THREE.BufferGeometry => {
    const tipLE = TAIL_ROOT_LE + SWEEP_TAN * TAIL_HALF_SPAN;
    const s = new THREE.Shape();
    s.moveTo(0, TAIL_ROOT_LE);
    s.lineTo(side * TAIL_HALF_SPAN, tipLE);
    s.lineTo(side * TAIL_HALF_SPAN, tipLE + 2.3);
    s.lineTo(0, TAIL_ROOT_LE + 8);
    s.closePath();
    const geo = new THREE.ExtrudeGeometry(s, {
      depth: 0.45,
      bevelEnabled: true,
      bevelThickness: 0.12,
      bevelSize: 0.12,
      bevelSegments: 2,
    });
    geo.rotateX(Math.PI / 2);
    return geo;
  };
  for (const side of [-1, 1] as const) {
    const tail = new THREE.Mesh(tailHalf(side), greyMat);
    tail.position.y = 1.2;
    tail.rotation.z = side * 0.06;
    root.add(tail);
  }

  // ---- APU 尾喷口 ----
  const apu = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.18, 0.7, 12), darkMat);
  apu.rotation.x = Math.PI / 2;
  apu.position.set(0, 0.4, TAIL_Z + 0.2);
  root.add(apu);

  // 阴影设置
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });

  return {
    root,
    tick: (dt, _t, state) => {
      // state.fans 为 true 时四个风扇盘绕自身 z 轴快速旋转
      if (state.fans) {
        for (const fan of fans) fan.rotation.z -= dt * 28;
      }
    },
  };
}
