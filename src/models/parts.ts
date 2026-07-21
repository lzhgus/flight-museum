import * as THREE from 'three';

/** 在两点之间生成一根圆柱（用于支柱、张线、链条、撑杆等） */
export function tubeBetween(
  a: [number, number, number],
  b: [number, number, number],
  radius: number,
  material: THREE.Material,
): THREE.Mesh {
  const start = new THREE.Vector3(...a);
  const end = new THREE.Vector3(...b);
  const dir = end.clone().sub(start);
  const length = dir.length();
  const geometry = new THREE.CylinderGeometry(radius, radius, length, 8);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.copy(start).addScaledVector(dir, 0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  return mesh;
}

/**
 * 生成一段带翼型截面的机翼段。
 * 截面形状定义在 (弦向, 厚度) 平面，沿展向拉伸，前缘朝 -Z、后缘朝 +Z。
 * 返回几何体以自身中心为原点。
 */
export function airfoilSection(
  span: number,
  chord: number,
  thickness: number,
  camber: number,
): THREE.ExtrudeGeometry {
  const c = chord / 2;
  const t = thickness / 2;
  const shape = new THREE.Shape();
  // 上表面：圆头前缘 + 上反弧
  shape.moveTo(-c, 0);
  shape.quadraticCurveTo(-c - t * 0.7, t * 0.7, -c * 0.82, t * 1.15);
  shape.quadraticCurveTo(-c * 0.3, camber + t, c * 0.25, camber + t * 0.35);
  shape.quadraticCurveTo(c * 0.75, camber * 0.4, c, camber * 0.08);
  // 后缘
  shape.lineTo(c, 0);
  // 下表面：平缓微弧
  shape.quadraticCurveTo(c * 0.5, -t * 0.25, 0, -t * 0.35);
  shape.quadraticCurveTo(-c * 0.7, -t * 0.5, -c, 0);

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: span,
    bevelEnabled: false,
    curveSegments: 24,
  });
  geometry.translate(0, 0, -span / 2);
  geometry.rotateY(-Math.PI / 2); // 展向映射到 X 轴，弦向映射到 Z 轴
  return geometry;
}

/** 一片螺旋桨叶（根到尖沿 +Y，带安装角） */
export function propBlade(radius: number, material: THREE.Material): THREE.Mesh {
  const shape = new THREE.Shape();
  const w = radius * 0.085; // 半宽
  shape.moveTo(-w * 0.5, radius * 0.1);
  shape.quadraticCurveTo(-w, radius * 0.45, -w * 0.85, radius * 0.8);
  shape.quadraticCurveTo(-w * 0.7, radius * 0.98, 0, radius);
  shape.quadraticCurveTo(w * 0.7, radius * 0.98, w * 0.85, radius * 0.8);
  shape.quadraticCurveTo(w, radius * 0.45, w * 0.5, radius * 0.1);
  shape.closePath();
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: radius * 0.03,
    bevelEnabled: false,
    curveSegments: 12,
  });
  geometry.translate(0, 0, -radius * 0.015);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.rotation.y = THREE.MathUtils.degToRad(16); // 安装角
  return mesh;
}
