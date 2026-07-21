import * as THREE from 'three';
import { tubeBetween } from './parts';
import type { Annotation, ExhibitModelInstance } from './types';

/**
 * AH-64"阿帕奇"武装直升机：攻击直升机的标杆。
 * 识别特征——串联阶梯双座、机鼻传感器转塔、机腹 30mm 链炮、
 * 两侧发动机短舱、短翼挂架、长尾梁 + 左侧尾旋翼。
 * 机头朝 -Z，X 轴沿横向，旋翼直径 14.6m，机身约 15m。
 */

export const ah64Annotations: Annotation[] = [
  {
    key: 'tandem-cockpit',
    name: { zh: '串联双座座舱', en: 'Tandem cockpit' },
    desc: {
      zh: '武器官坐前舱、飞行员坐后舱，后座明显抬高，保证两人都有良好视野。座舱周围有装甲保护，可抵御步枪子弹直射。',
      en: 'Gunner in front, pilot in the raised rear seat so both see clearly. The armored "bathtub" around the crew stops rifle-caliber fire.',
    },
    position: [0, 3.0, -4.4],
  },
  {
    key: 'chain-gun',
    name: { zh: '30mm M230 链炮', en: '30 mm M230 chain gun' },
    desc: {
      zh: '机腹下方的链炮由外部链条传动驱动，射速约每分钟 625 发。它随动于乘员的头盔瞄准具——飞行员看向哪里，炮口就指向哪里。',
      en: 'The externally-driven chain gun fires about 625 rounds per minute. It slaves to the crew’s helmet sights — the gun points wherever they look.',
    },
    position: [0, 0.55, -4.9],
  },
  {
    key: 'sensor-turret',
    name: { zh: '机鼻传感器转塔', en: 'Nose sensor turret' },
    desc: {
      zh: '转塔内集成 TADS 目标捕获瞄准具与 PNVS 飞行员夜视系统，红外与电视传感器让阿帕奇在黑夜和恶劣天气中照常作战。',
      en: 'The turret packs the TADS target sight and PNVS pilot night-vision system — infrared and TV sensors let the Apache fight at night and in bad weather.',
    },
    position: [0, 0.95, -7.0],
  },
  {
    key: 'hellfire',
    name: { zh: '短翼挂架与"地狱火"导弹', en: 'Stub wing & Hellfire missiles' },
    desc: {
      zh: '两侧短翼下共 4 个挂点，典型挂载为 16 枚 AGM-114"地狱火"反坦克导弹，或换成 70mm 火箭巢。导弹采用激光半主动制导，可"发射后不管"。',
      en: 'Four pylons under the stub wings typically carry up to 16 laser-guided AGM-114 Hellfire anti-tank missiles, or 70 mm rocket pods.',
    },
    position: [2.35, 1.0, -1.2],
  },
  {
    key: 'engines',
    name: { zh: '双发动机短舱', en: 'Twin engine nacelles' },
    desc: {
      zh: '两台通用电气 T700 涡轴发动机分置机身两侧，各输出约 2000 马力；排气口朝上，利用旋翼下洗气流吹散热气，降低红外特征。一台被击中后另一台仍可维持飞行。',
      en: 'Two GE T700 turboshafts, about 2,000 hp each, sit on either side of the fuselage. Upward exhausts mix with rotor downwash to cut infrared signature, and one engine can keep it flying if the other is hit.',
    },
    position: [1.35, 2.55, -0.8],
  },
  {
    key: 'main-rotor',
    name: { zh: '四叶主旋翼', en: 'Four-blade main rotor' },
    desc: {
      zh: '直径 14.6 米的全铰接式旋翼提供升力与机动能力；桨叶被 23mm 炮弹击中后仍能继续工作，旋翼轴甚至允许机身以旋翼为支点做剧烈机动。',
      en: 'The 14.6 m fully-articulated rotor provides lift and agility; blades are designed to keep working after taking 23 mm hits.',
    },
    position: [3.6, 3.7, -0.8],
  },
  {
    key: 'tail-rotor',
    name: { zh: '尾旋翼', en: 'Tail rotor' },
    desc: {
      zh: '尾梁左侧的四叶尾旋翼抵消主旋翼扭矩、控制航向。一旦尾旋翼失效，阿帕奇可依靠垂尾和前飞速度维持方向返场。',
      en: 'The four-blade tail rotor on the left of the fin counters main-rotor torque and steers yaw; with it lost, the Apache can still fly home on forward speed and the fin.',
    },
    position: [-0.55, 2.9, 7.5],
  },
];

export function createAh64(): ExhibitModelInstance {
  const root = new THREE.Group();
  root.name = 'ah64-apache';

  const oliveMat = new THREE.MeshStandardMaterial({ color: 0x5a6148, roughness: 0.82, metalness: 0.08 });
  const rotorMat = new THREE.MeshStandardMaterial({ color: 0x2b2e26, roughness: 0.6, metalness: 0.25 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x0e1318, roughness: 0.15, metalness: 0.9 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x4a4d4e, roughness: 0.4, metalness: 0.7 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1c1e20, roughness: 0.5, metalness: 0.5 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x151515, roughness: 0.9 });

  // ---- 机身主体（机头 -Z） ----
  // 主舱体：座舱 + 发动机段
  const hull = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.25, 8.8), oliveMat);
  hull.position.set(0, 1.45, -1.9);
  root.add(hull);
  // 机鼻收细段
  const nose = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 18), oliveMat);
  nose.scale.set(0.7, 0.75, 1.3);
  nose.position.set(0, 1.35, -5.7);
  root.add(nose);
  // 背部脊线（发动机舱顶）
  const spine = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.5, 4.2), oliveMat);
  spine.position.set(0, 2.25, -0.6);
  root.add(spine);

  // ---- 串联座舱（前低后高两个玻璃泡） ----
  const canopyFront = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 18), glassMat);
  canopyFront.scale.set(0.6, 0.5, 1.05);
  canopyFront.position.set(0, 2.22, -5.25);
  root.add(canopyFront);
  const canopyRear = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 18), glassMat);
  canopyRear.scale.set(0.62, 0.55, 1.1);
  canopyRear.position.set(0, 2.6, -3.55);
  root.add(canopyRear);
  // 后座垫高台
  const step = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.55, 2.2), oliveMat);
  step.position.set(0, 2.15, -3.5);
  root.add(step);

  // ---- 机鼻传感器转塔（TADS/PNVS） ----
  const turret = new THREE.Group();
  turret.position.set(0, 0.9, -7.0);
  const turretBase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.55, 14), metalMat);
  turretBase.rotation.z = Math.PI / 2;
  turret.add(turretBase);
  for (const sx of [-0.2, 0.2]) {
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 14), darkMat);
    ball.position.set(sx, 0, -0.1);
    turret.add(ball);
    const lens = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), glassMat);
    lens.position.set(sx, 0, -0.28);
    turret.add(lens);
  }
  root.add(turret);

  // ---- 30mm 链炮（挂在小铰链组上，随动摆动） ----
  const gunMount = new THREE.Group();
  gunMount.position.set(0, 0.95, -4.4);
  const mountBox = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.28, 0.6), metalMat);
  gunMount.add(mountBox);
  const gunBody = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.9), darkMat);
  gunBody.position.set(0, -0.08, -0.4);
  gunMount.add(gunBody);
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.5, 10), darkMat);
  barrel.rotation.x = -Math.PI / 2;
  barrel.position.set(0, -0.08, -1.35);
  gunMount.add(barrel);
  const muzzle = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.18, 10), darkMat);
  muzzle.rotation.x = -Math.PI / 2;
  muzzle.position.set(0, -0.08, -2.0);
  gunMount.add(muzzle);
  root.add(gunMount);

  // ---- 发动机短舱（两侧，排气口朝上） ----
  for (const side of [-1, 1] as const) {
    const nacelle = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.8, 2.8), oliveMat);
    nacelle.position.set(side * 1.15, 2.05, -0.7);
    root.add(nacelle);
    // 进气口（前缘深色开口）
    const intake = new THREE.Mesh(new THREE.CircleGeometry(0.28, 16), darkMat);
    intake.position.set(side * 1.15, 2.05, -2.12);
    intake.rotation.y = Math.PI;
    root.add(intake);
    // 上弯排气管
    const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.7, 12), metalMat);
    exhaust.position.set(side * 1.15, 2.65, 0.1);
    exhaust.rotation.x = 0.35;
    root.add(exhaust);
    const exhaustLip = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.06, 12), darkMat);
    exhaustLip.position.set(side * 1.15, 2.98, 0.22);
    exhaustLip.rotation.x = 0.35;
    root.add(exhaustLip);
  }

  // ---- 尾梁（向后收细） ----
  const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.55, 5.8, 14), oliveMat);
  boom.rotation.x = Math.PI / 2; // 细端朝 +Z
  boom.position.set(0, 1.95, 5.4);
  root.add(boom);

  // ---- 垂尾（带后掠） ----
  const fin = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.1, 1.5), oliveMat);
  fin.position.set(0, 2.5, 7.6);
  fin.rotation.x = -0.18;
  root.add(fin);
  const finTip = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.7, 0.9), oliveMat);
  finTip.position.set(0, 3.6, 7.85);
  finTip.rotation.x = -0.3;
  root.add(finTip);

  // ---- 平尾 ----
  const stab = new THREE.Mesh(new THREE.BoxGeometry(4.3, 0.07, 0.85), oliveMat);
  stab.position.set(0, 2.15, 5.7);
  root.add(stab);

  // ---- 尾旋翼（左侧，绕 X 轴，四叶） ----
  const tailRotor = new THREE.Group();
  tailRotor.position.set(-0.2, 3.05, 7.55);
  const tailHub = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.3, 10), metalMat);
  tailHub.rotation.z = Math.PI / 2;
  tailRotor.add(tailHub);
  for (let i = 0; i < 4; i++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.3, 0.22), rotorMat);
    blade.position.y = 0.75;
    const holder = new THREE.Group();
    holder.rotation.x = (i * Math.PI) / 2;
    holder.add(blade);
    tailRotor.add(holder);
  }
  root.add(tailRotor);

  // ---- 短翼挂架 ----
  for (const side of [-1, 1] as const) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.09, 1.05), oliveMat);
    wing.position.set(side * 1.75, 1.72, -1.2);
    wing.rotation.z = -side * 0.07; // 下反角
    root.add(wing);

    // 内侧挂点：火箭巢圆筒
    const podPylon = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.3, 0.7), metalMat);
    podPylon.position.set(side * 1.3, 1.55, -1.2);
    root.add(podPylon);
    const rocketPod = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 1.7, 14), oliveMat);
    rocketPod.rotation.x = Math.PI / 2;
    rocketPod.position.set(side * 1.3, 1.25, -1.2);
    root.add(rocketPod);
    const podNose = new THREE.Mesh(new THREE.SphereGeometry(0.19, 12, 10), oliveMat);
    podNose.position.set(side * 1.3, 1.25, -2.05);
    root.add(podNose);

    // 外侧挂点：地狱火导弹滑轨组（2x2）
    const railPylon = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.3, 0.7), metalMat);
    railPylon.position.set(side * 2.35, 1.52, -1.2);
    root.add(railPylon);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.1, 1.5), metalMat);
    rail.position.set(side * 2.35, 1.28, -1.2);
    root.add(rail);
    for (const dy of [-0.14, 0.02]) {
      for (const dx of [-0.12, 0.12]) {
        const missile = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 1.6, 10), darkMat);
        missile.rotation.x = Math.PI / 2;
        missile.position.set(side * 2.35 + dx, 1.28 + dy, -1.2);
        root.add(missile);
        const mNose = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), glassMat);
        mNose.position.set(side * 2.35 + dx, 1.28 + dy, -2.0);
        root.add(mNose);
      }
    }
  }

  // ---- 固定后三点起落架 ----
  for (const side of [-1, 1] as const) {
    root.add(tubeBetween([side * 0.8, 1.35, -0.5], [side * 1.45, 0.5, -0.6], 0.06, metalMat));
    root.add(tubeBetween([side * 0.8, 1.0, -1.3], [side * 1.45, 0.5, -0.6], 0.045, metalMat));
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.2, 16), tireMat);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(side * 1.45, 0.33, -0.6);
    root.add(wheel);
    const hubcap = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.22, 12), metalMat);
    hubcap.rotation.z = Math.PI / 2;
    hubcap.position.set(side * 1.45, 0.33, -0.6);
    root.add(hubcap);
  }
  // 尾轮
  root.add(tubeBetween([0, 1.7, 4.4], [0, 0.4, 4.9], 0.05, metalMat));
  const tailWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.12, 14), tireMat);
  tailWheel.rotation.z = Math.PI / 2;
  tailWheel.position.set(0, 0.2, 4.95);
  root.add(tailWheel);

  // ---- 主旋翼（绕 Y 轴，四叶） ----
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 1.4, 12), metalMat);
  mast.position.set(0, 2.9, -0.8);
  root.add(mast);

  const mainRotor = new THREE.Group();
  mainRotor.position.set(0, 3.55, -0.8);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.3, 14), metalMat);
  mainRotor.add(hub);
  // 桨叶平面形状：根到尖带后掠尖削
  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(0.0, 0.23);
  bladeShape.lineTo(6.55, 0.23);
  bladeShape.lineTo(7.3, -0.02);
  bladeShape.lineTo(6.85, -0.23);
  bladeShape.lineTo(0.0, -0.23);
  bladeShape.closePath();
  const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, { depth: 0.06, bevelEnabled: false });
  bladeGeo.translate(0, 0, -0.03);
  bladeGeo.rotateX(Math.PI / 2); // 展向 -> X，弦向 -> Z
  for (let i = 0; i < 4; i++) {
    const holder = new THREE.Group();
    holder.rotation.y = (i * Math.PI) / 2;
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.6, 10), metalMat);
    grip.rotation.z = Math.PI / 2;
    grip.position.x = 0.45;
    holder.add(grip);
    const blade = new THREE.Mesh(bladeGeo, rotorMat);
    blade.position.x = 0.3;
    holder.add(blade);
    mainRotor.add(holder);
  }
  root.add(mainRotor);

  // 阴影设置
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });

  return {
    root,
    tick(dt, t, state) {
      if (state.rotors) {
        mainRotor.rotation.y += dt * 8;
        tailRotor.rotation.x += dt * 30;
      }
      // 链炮随动瞄准：缓慢左右摆动
      gunMount.rotation.y = Math.sin(t * 0.5) * 0.4;
    },
  };
}
