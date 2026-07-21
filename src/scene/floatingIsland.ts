import * as THREE from 'three';
import { mulberry32 } from './stage';

/**
 * 遗迹浮岛：参考《天空之城》的意象——
 * 灰蓝巨岩 + 鼠尾草色草甸 + 残柱拱廊 + 中央主堡 + 山顶巨树 + 垂藤 + 瀑布。
 * 全部程序化生成，确定种子，无外部资产。
 */

const STONE = 0x93a0a4; // 灰蓝石料
const STONE_MOSSY = 0x84947e; // 覆苔石料
const GRASS = 0x7a9873; // 鼠尾草绿
const FOLIAGE = 0x4f7350;
const TRUNK = 0x6a5a48;
const ROCK = 0x87919a;

function std(color: number, roughness = 0.9): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color, roughness, flatShading: true });
}

/** 确定性顶点噪声 */
function jitter(value: number, seed: number, amp: number): number {
  return value + Math.sin(seed * 12.9898) * amp * 0.5 + Math.cos(seed * 78.233) * amp * 0.5;
}

/** 断裂的圆柱：顶部顶点错位，制造残破感 */
function brokenColumn(height: number, radius: number, mat: THREE.Material, seed: number): THREE.Mesh {
  const geo = new THREE.CylinderGeometry(radius * 0.88, radius, height, 9, 4);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    if (y > height * 0.2) {
      pos.setY(i, jitter(y, seed + i, height * 0.16));
    }
  }
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, mat);
}

/** 破碎的方块（主堡用）：上边缘错位 */
function brokenBox(w: number, h: number, d: number, mat: THREE.Material, seed: number): THREE.Mesh {
  const geo = new THREE.BoxGeometry(w, h, d, 3, 2, 3);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    if (pos.getY(i) > h * 0.3) {
      pos.setY(i, jitter(pos.getY(i), seed + i * 1.7, h * 0.35));
      pos.setX(i, jitter(pos.getX(i), seed + i * 2.3, w * 0.06));
    }
  }
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, mat);
}

/** 带拱洞的残墙 */
function archWall(
  width: number,
  height: number,
  arches: number,
  thickness: number,
  mat: THREE.Material,
): THREE.Mesh {
  const shape = new THREE.Shape();
  shape.moveTo(-width / 2, 0);
  shape.lineTo(width / 2, 0);
  shape.lineTo(width / 2, height);
  shape.lineTo(-width / 2, height);
  shape.closePath();

  const aw = width / (arches * 2.6); // 拱洞半径
  const spring = height * 0.52; // 起拱高度
  for (let i = 0; i < arches; i++) {
    const cx = -width / 2 + ((i + 0.5) / arches) * width;
    const hole = new THREE.Path();
    hole.moveTo(cx - aw, 0);
    hole.lineTo(cx - aw, spring);
    hole.absarc(cx, spring, aw, Math.PI, 0, true);
    hole.lineTo(cx + aw, 0);
    hole.closePath();
    shape.holes.push(hole);
  }
  const geo = new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false, curveSegments: 12 });
  geo.translate(0, 0, -thickness / 2);
  return new THREE.Mesh(geo, mat);
}

/** 山顶巨树：扭曲树干 + 噪声树冠 */
function bigTree(rng: () => number): THREE.Group {
  const tree = new THREE.Group();
  const trunkMat = std(TRUNK, 0.95);
  const spine = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.35, 1.1, 0.1),
    new THREE.Vector3(-0.25, 2.2, -0.15),
    new THREE.Vector3(0.2, 3.2, 0.1),
  ]);
  tree.add(new THREE.Mesh(new THREE.TubeGeometry(spine, 10, 0.3, 7), trunkMat));
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + rng();
    const branch = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 2.2 + rng() * 0.8, 0),
      new THREE.Vector3(Math.cos(a) * 0.9, 2.9 + rng() * 0.6, Math.sin(a) * 0.9),
      new THREE.Vector3(Math.cos(a) * 1.7, 3.3 + rng() * 0.7, Math.sin(a) * 1.7),
    ]);
    tree.add(new THREE.Mesh(new THREE.TubeGeometry(branch, 6, 0.1, 5), trunkMat));
  }
  const leafMat = std(FOLIAGE, 0.95);
  for (let i = 0; i < 7; i++) {
    const r = 0.9 + rng() * 0.9;
    const geo = new THREE.IcosahedronGeometry(r, 1);
    const pos = geo.attributes.position;
    for (let j = 0; j < pos.count; j++) {
      pos.setXYZ(
        j,
        jitter(pos.getX(j), i * 31 + j, 0.3),
        jitter(pos.getY(j), i * 17 + j, 0.25),
        jitter(pos.getZ(j), i * 13 + j, 0.3),
      );
    }
    geo.computeVertexNormals();
    const blob = new THREE.Mesh(geo, leafMat);
    const a = rng() * Math.PI * 2;
    blob.position.set(Math.cos(a) * (1 + rng() * 1.3), 3.4 + rng() * 1.2, Math.sin(a) * (1 + rng() * 1.3));
    tree.add(blob);
  }
  return tree;
}

/** 垂藤：从边缘挂下的绿色曲线 */
function vine(length: number, mat: THREE.Material, rng: () => number): THREE.Mesh {
  const sway = () => (rng() - 0.5) * 1.2;
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(sway(), -length * 0.4, sway()),
    new THREE.Vector3(sway(), -length, sway()),
  ]);
  return new THREE.Mesh(new THREE.TubeGeometry(curve, 6, 0.07, 4), mat);
}

/** 瀑布：半透明白片 */
function waterfall(length: number): THREE.Group {
  const falls = new THREE.Group();
  const sheet = new THREE.Mesh(
    new THREE.PlaneGeometry(0.34, length, 1, 8),
    new THREE.MeshBasicMaterial({
      color: 0xeaf4f8,
      transparent: true,
      opacity: 0.32,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  sheet.position.y = -length / 2;
  falls.add(sheet);
  return falls;
}

export interface RuinsIsland {
  group: THREE.Group;
}

export function createRuinsIsland(): RuinsIsland {
  const island = new THREE.Group();
  const rng = mulberry32(20261217);

  // ---- 巨岩基座：倒锥体 + 噪声 ----
  const rockGeo = new THREE.ConeGeometry(7, 7.5, 30, 7);
  rockGeo.rotateX(Math.PI);
  const rockPos = rockGeo.attributes.position;
  const rv = new THREE.Vector3();
  for (let i = 0; i < rockPos.count; i++) {
    rv.fromBufferAttribute(rockPos, i);
    const n =
      Math.sin(rv.x * 1.3 + rv.y * 0.9) * 0.45 +
      Math.cos(rv.z * 1.7 - rv.y * 1.2) * 0.4 +
      Math.sin((rv.x + rv.z) * 2.4) * 0.25;
    const flatness = THREE.MathUtils.clamp((3.6 - rv.y) / 7.5, 0.12, 1);
    rv.addScaledVector(rv.clone().normalize(), n * flatness);
    rockPos.setXYZ(i, rv.x, rv.y, rv.z);
  }
  rockGeo.computeVertexNormals();
  island.add(new THREE.Mesh(rockGeo, std(ROCK, 0.98)));

  // ---- 顶部草甸 ----
  const grass = new THREE.Mesh(
    new THREE.SphereGeometry(6.6, 36, 14, 0, Math.PI * 2, 0, Math.PI / 2),
    std(GRASS, 0.95),
  );
  grass.scale.y = 0.24;
  grass.position.y = 3.68;
  island.add(grass);
  const GROUND = 3.95; // 建筑基面

  const stoneMat = std(STONE, 0.92);
  const mossyMat = std(STONE_MOSSY, 0.95);

  // ---- 中央主堡：三层错位退台，加高加强天际线 ----
  const keep = new THREE.Group();
  const tiers: [number, number, number, number][] = [
    [3.0, 2.2, 2.8, 1.1],
    [2.3, 1.8, 2.2, 3.0],
    [1.6, 1.5, 1.7, 4.5],
  ];
  tiers.forEach(([w, h, d, y], i) => {
    const box = brokenBox(w, h, d, i % 2 ? mossyMat : stoneMat, i * 7 + 3);
    box.position.y = y;
    box.rotation.y = i * 0.18;
    keep.add(box);
  });
  // 主堡上的残柱尖塔
  const spire = brokenColumn(1.9, 0.24, stoneMat, 11);
  spire.position.y = 5.9;
  keep.add(spire);
  keep.position.set(-0.4, GROUND, -0.6);
  island.add(keep);

  // ---- 残柱廊（前排，部分带楣梁） ----
  const colonnade = new THREE.Group();
  const cols = 6;
  for (let i = 0; i < cols; i++) {
    const h = i < 3 ? 2.5 : 1.1 + rng() * 0.8; // 右侧几根已断
    const col = brokenColumn(h, 0.19, i % 2 ? stoneMat : mossyMat, i * 5 + 1);
    col.position.set(i * 0.95, h / 2, 0);
    colonnade.add(col);
  }
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.24, 0.38), stoneMat);
  lintel.position.set(0.95, 2.62, 0);
  colonnade.add(lintel);
  colonnade.position.set(-3.4, GROUND, 2.4);
  colonnade.rotation.y = 0.12;
  island.add(colonnade);

  // ---- 拱墙 ×2 + 高架渠 ----
  const wall1 = archWall(4.6, 2.6, 3, 0.42, stoneMat);
  wall1.position.set(3.6, GROUND, 0.9);
  wall1.rotation.y = -0.5;
  island.add(wall1);

  const wall2 = archWall(3.6, 2.2, 2, 0.42, mossyMat);
  wall2.position.set(-4.0, GROUND, -0.4);
  wall2.rotation.y = 0.55;
  island.add(wall2);

  const aqueduct = archWall(5.6, 2.2, 4, 0.44, stoneMat);
  aqueduct.position.set(0.8, GROUND + 0.5, -3.6);
  aqueduct.rotation.y = 0.08;
  island.add(aqueduct);

  // ---- 山顶巨树（遗迹的标志性剪影） ----
  const tree = bigTree(rng);
  tree.position.set(2.0, GROUND, -2.2);
  tree.scale.setScalar(1.15);
  island.add(tree);

  // ---- 灌木 ----
  const bushMat = std(0x5d8560, 0.95);
  for (let i = 0; i < 14; i++) {
    const r = 0.25 + rng() * 0.35;
    const geo = new THREE.IcosahedronGeometry(r, 1);
    geo.computeVertexNormals();
    const bush = new THREE.Mesh(geo, bushMat);
    const a = rng() * Math.PI * 2;
    const rr = 1 + rng() * 4.6;
    bush.position.set(Math.cos(a) * rr, GROUND + r * 0.3, Math.sin(a) * rr);
    island.add(bush);
  }

  // ---- 岩壁平台（挑出的小台地，带断柱与灌木） ----
  for (const [angle, y, size] of [
    [0.7, 1.6, 2.2],
    [2.6, 0.4, 1.8],
    [4.4, 2.2, 1.6],
  ] as const) {
    const ledge = new THREE.Mesh(new THREE.BoxGeometry(size, 0.35, size * 0.7), mossyMat);
    const rr = 5.2 - y * 0.42;
    ledge.position.set(Math.cos(angle) * rr, y, Math.sin(angle) * rr);
    ledge.rotation.y = -angle + Math.PI / 2;
    island.add(ledge);
    const stub = brokenColumn(0.7 + rng() * 0.5, 0.14, stoneMat, angle * 10);
    stub.position.copy(ledge.position).y = y + 0.55;
    island.add(stub);
  }

  // ---- 垂藤：草甸边缘与平台下方 ----
  const vineMat = std(0x5a7f52, 0.95);
  for (let i = 0; i < 16; i++) {
    const a = rng() * Math.PI * 2;
    const v = vine(2 + rng() * 3, vineMat, rng);
    v.position.set(Math.cos(a) * 6.3, GROUND - 0.1, Math.sin(a) * 6.3);
    island.add(v);
  }

  // ---- 瀑布 ×2（从台地边缘泻下） ----
  const falls1 = waterfall(4.5);
  falls1.position.set(4.6, 2.4, 3.0);
  island.add(falls1);
  const falls2 = waterfall(3.5);
  falls2.position.set(-4.2, 1.6, 3.4);
  island.add(falls2);

  island.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });

  return { group: island };
}

/** 悬浮碎石：小岩块 + 一截断柱，绕岛缓漂 */
export function createFloatingShard(size: number, seed: number): THREE.Group {
  const rng = mulberry32(seed);
  const shard = new THREE.Group();
  const geo = new THREE.ConeGeometry(size, size * 1.4, 12, 3);
  geo.rotateX(Math.PI);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    pos.setXYZ(
      i,
      jitter(pos.getX(i), seed + i, size * 0.18),
      jitter(pos.getY(i), seed + i * 2, size * 0.18),
      jitter(pos.getZ(i), seed + i * 3, size * 0.18),
    );
  }
  geo.computeVertexNormals();
  shard.add(new THREE.Mesh(geo, std(ROCK, 0.98)));
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(size * 0.85, size * 0.95, size * 0.22, 12), std(GRASS, 0.95));
  cap.position.y = size * 0.72;
  shard.add(cap);
  const stub = brokenColumn(size * 0.5, size * 0.1, std(STONE, 0.92), seed + 5);
  stub.position.y = size * 0.95;
  shard.add(stub);
  shard.rotation.y = rng() * Math.PI * 2;
  return shard;
}
