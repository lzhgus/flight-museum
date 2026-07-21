import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export interface Stage {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  controls: OrbitControls;
  /** 每帧回调，参数为距上一帧的秒数与总秒数 */
  onTick(fn: (dt: number, t: number) => void): void;
  dispose(): void;
}

/** 渐变天空穹顶着色器 */
export function createSkyDome(): THREE.Mesh {
  const geometry = new THREE.SphereGeometry(420, 32, 24);
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      topColor: { value: new THREE.Color(0x3d8fd6) },
      midColor: { value: new THREE.Color(0x9fd0f0) },
      bottomColor: { value: new THREE.Color(0xfdf3e3) },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorld;
      void main() {
        vWorld = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 topColor;
      uniform vec3 midColor;
      uniform vec3 bottomColor;
      varying vec3 vWorld;
      void main() {
        float h = vWorld.y;
        vec3 col = h > 0.0
          ? mix(midColor, topColor, pow(min(h * 1.6, 1.0), 0.7))
          : mix(midColor, bottomColor, pow(min(-h * 3.0, 1.0), 0.6));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  return new THREE.Mesh(geometry, material);
}

/** 程序化云朵贴图：canvas 上画几团高斯模糊圆 */
function createCloudTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const blobs: [number, number, number][] = [
    [128, 150, 70],
    [90, 130, 50],
    [170, 128, 48],
    [120, 110, 44],
    [150, 118, 40],
    [70, 152, 34],
    [190, 150, 36],
  ];
  for (const [x, y, r] of blobs) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(255,255,255,0.95)');
    g.addColorStop(0.6, 'rgba(255,255,255,0.55)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createClouds(scene: THREE.Scene): THREE.Sprite[] {
  const texture = createCloudTexture();
  const sprites: THREE.Sprite[] = [];
  const rng = mulberry32(20261217);
  for (let i = 0; i < 26; i++) {
    const material = new THREE.SpriteMaterial({
      map: texture,
      transparent: true,
      opacity: 0.55 + rng() * 0.35,
      depthWrite: false,
    });
    const sprite = new THREE.Sprite(material);
    const angle = rng() * Math.PI * 2;
    const radius = 60 + rng() * 160;
    const below = i < 10; // 一部分云铺在下方，营造"云海"
    sprite.position.set(
      Math.cos(angle) * radius,
      below ? -18 - rng() * 30 : -6 + rng() * 36,
      Math.sin(angle) * radius,
    );
    const scale = below ? 60 + rng() * 70 : 22 + rng() * 40;
    sprite.scale.set(scale, scale * 0.45, 1);
    sprite.userData.driftSpeed = 0.15 + rng() * 0.35;
    sprite.userData.baseX = sprite.position.x;
    scene.add(sprite);
    sprites.push(sprite);
  }
  return sprites;
}

/** 可复现的伪随机数 */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createStage(canvas: HTMLCanvasElement): Stage {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xcfe4f5, 140, 400);
  scene.add(createSkyDome());

  // 光照：半球环境光 + 一盏带阴影的"太阳"
  const hemi = new THREE.HemisphereLight(0xbfdcff, 0xf2e2c4, 0.9);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff5e6, 2.4);
  sun.position.set(18, 26, 10);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -15;
  sun.shadow.camera.right = 15;
  sun.shadow.camera.top = 15;
  sun.shadow.camera.bottom = -15;
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 80;
  sun.shadow.bias = -0.0004;
  scene.add(sun);
  const fill = new THREE.DirectionalLight(0xd6e9ff, 0.5);
  fill.position.set(-14, 8, -12);
  scene.add(fill);

  const clouds = createClouds(scene);

  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 1000);
  camera.position.set(12, 5, -14); // 默认朝向机头（鸭翼一侧）

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.minDistance = 5;
  controls.maxDistance = 70;
  controls.maxPolarAngle = Math.PI * 0.62;
  controls.target.set(0, 1.6, 0);
  controls.autoRotateSpeed = 1.2;

  const tickFns: ((dt: number, t: number) => void)[] = [];
  const clock = new THREE.Clock();
  let raf = 0;

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (canvas.width === w && canvas.height === h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };

  const loop = () => {
    raf = requestAnimationFrame(loop);
    resize();
    const dt = Math.min(clock.getDelta(), 0.1);
    const t = clock.elapsedTime;
    for (const cloud of clouds) {
      cloud.position.x = cloud.userData.baseX + Math.sin(t * 0.05 * cloud.userData.driftSpeed) * 12 + t * cloud.userData.driftSpeed * 0.3;
    }
    for (const fn of tickFns) fn(dt, t);
    controls.update();
    renderer.render(scene, camera);
  };
  loop();

  return {
    scene,
    camera,
    renderer,
    controls,
    onTick: (fn) => tickFns.push(fn),
    dispose: () => {
      cancelAnimationFrame(raf);
      controls.dispose();
      renderer.dispose();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Sprite) {
          obj.geometry?.dispose?.();
          const material = (obj as THREE.Mesh).material ?? (obj as THREE.Sprite).material;
          for (const m of Array.isArray(material) ? material : [material]) {
            const withMap = m as THREE.Material & { map?: THREE.Texture };
            withMap?.map?.dispose?.();
            m?.dispose?.();
          }
        }
      });
    },
  };
}
