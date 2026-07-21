import * as THREE from 'three';
import { createSkyDome, createClouds, mulberry32 } from './stage';
import { createRuinsIsland, createFloatingShard } from './floatingIsland';
import { createWrightFlyer } from '../models/wrightFlyer';

export interface HeroScene {
  /** 页面滚动进度 0..1，驱动镜头沿航线飞行 */
  setProgress(p: number): void;
  dispose(): void;
}

/** 天色：明亮白昼（地平线带淡晚霞）→ 金橙黄昏 */
const SKY_DAY = { top: 0x5b9ed8, mid: 0x9cc8ec, bottom: 0xf6ddc8, fog: 0xc2d6e6 };
const SKY_DUSK = { top: 0x7d8fd0, mid: 0xf2ac84, bottom: 0xf9ddb0, fog: 0xf0c9a4 };

export function createHeroScene(canvas: HTMLCanvasElement): HeroScene {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(SKY_DAY.fog, 60, 320);
  const sky = createSkyDome();
  scene.add(sky);
  const skyUniforms = (sky.material as THREE.ShaderMaterial).uniforms;

  // 明亮通透的光照：暖阳 + 充足天光
  const hemi = new THREE.HemisphereLight(0xd8ecff, 0xf2e4cc, 1.2);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff0d8, 2.0);
  sun.position.set(20, 26, 12);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -18;
  sun.shadow.camera.right = 18;
  sun.shadow.camera.top = 18;
  sun.shadow.camera.bottom = -18;
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 90;
  sun.shadow.bias = -0.0004;
  scene.add(sun);
  const fill = new THREE.DirectionalLight(0xd6e9ff, 0.4);
  fill.position.set(-16, 10, -14);
  scene.add(fill);
  const ambient = new THREE.AmbientLight(0xe8f0f2, 0.3);
  scene.add(ambient);
  // 云海向上的反弹光，托亮岛底
  const upLight = new THREE.DirectionalLight(0xd8e6ec, 0.55);
  upLight.position.set(0, -14, 6);
  scene.add(upLight);

  const clouds = createClouds(scene);

  // 遗迹浮岛：开场在画面右下方
  const { group: island } = createRuinsIsland();
  island.scale.setScalar(1.25);
  island.position.set(10.2, -2.4, -11.5);
  scene.add(island);

  // 悬浮碎石群
  const rng = mulberry32(7);
  const shards: THREE.Group[] = [];
  for (let i = 0; i < 6; i++) {
    const shard = createFloatingShard(0.6 + rng() * 1.1, 100 + i);
    shard.userData.angle = rng() * Math.PI * 2;
    shard.userData.radius = 16 + rng() * 14;
    shard.userData.speed = 0.02 + rng() * 0.03;
    shard.userData.y = -4 + rng() * 8;
    shard.userData.bob = 0.4 + rng() * 0.6;
    scene.add(shard);
    shards.push(shard);
  }

  // 绕岛飞行的飞行者一号（缩小、不带导轨）
  const flyer = createWrightFlyer({ rail: false });
  flyer.root.scale.setScalar(0.5);
  scene.add(flyer.root);
  const FLYER_ORBIT = 10.5;

  // 岛周云雾环（更密，强化雾气感）
  const mistRing: THREE.Sprite[] = [];
  const cloudTexture = (clouds[0].material as THREE.SpriteMaterial).map;
  for (let i = 0; i < 14; i++) {
    const material = new THREE.SpriteMaterial({
      map: cloudTexture,
      transparent: true,
      opacity: 0.3 + rng() * 0.25,
      depthWrite: false,
    });
    const sprite = new THREE.Sprite(material);
    const scale = 6 + rng() * 8;
    sprite.scale.set(scale, scale * 0.4, 1);
    sprite.userData.angle = rng() * Math.PI * 2;
    sprite.userData.radius = 8 + rng() * 4;
    sprite.userData.speed = 0.04 + rng() * 0.06;
    sprite.userData.y = -2.5 + rng() * 2.5;
    scene.add(sprite);
    mistRing.push(sprite);
  }

  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 1000);
  camera.position.set(0, 4.5, 25);

  // 滚动镜头航线：开场 → 滑向悬浮岛 → 绕到岛底 → 俯冲进入云海
  const camPath = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 4.5, 25),
    new THREE.Vector3(4.5, 4.2, 7),
    new THREE.Vector3(11, 1, -2),
    new THREE.Vector3(5, -9.5, 3),
    new THREE.Vector3(-2, -17, 15),
  ]);
  const targetPath = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 1.6, -4),
    new THREE.Vector3(6, 1.8, -8),
    new THREE.Vector3(10.2, 0.4, -11.5),
    new THREE.Vector3(10.2, -4.5, -11.5),
    new THREE.Vector3(0, -20, -12),
  ]);
  let progressTarget = 0;
  let progress = 0;

  // 鼠标视差
  const mouse = new THREE.Vector2(0, 0);
  const onPointerMove = (e: PointerEvent) => {
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
  };
  window.addEventListener('pointermove', onPointerMove);

  const clock = new THREE.Clock();
  let raf = 0;

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (w === 0 || h === 0) return;
    if (canvas.width === w && canvas.height === h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };

  const colA = new THREE.Color();
  const colB = new THREE.Color();
  const lerpUniform = (uniform: { value: THREE.Color }, day: number, dusk: number, p: number) => {
    colA.setHex(day);
    colB.setHex(dusk);
    uniform.value.lerpColors(colA, colB, p);
  };

  const loop = () => {
    raf = requestAnimationFrame(loop);
    resize();
    const dt = Math.min(clock.getDelta(), 0.1);
    const t = clock.elapsedTime;

    // 滚动进度平滑趋近
    progress += (progressTarget - progress) * 0.055;
    const p = THREE.MathUtils.smoothstep(progress, 0, 1);
    const dusk = THREE.MathUtils.smoothstep(progress, 0.28, 0.95);

    // 天色随滚动进入黄昏
    lerpUniform(skyUniforms.topColor, SKY_DAY.top, SKY_DUSK.top, dusk);
    lerpUniform(skyUniforms.midColor, SKY_DAY.mid, SKY_DUSK.mid, dusk);
    lerpUniform(skyUniforms.bottomColor, SKY_DAY.bottom, SKY_DUSK.bottom, dusk);
    colA.setHex(SKY_DAY.fog);
    colB.setHex(SKY_DUSK.fog);
    (scene.fog as THREE.Fog).color.lerpColors(colA, colB, dusk);
    sun.intensity = THREE.MathUtils.lerp(2.0, 1.6, dusk);
    hemi.intensity = THREE.MathUtils.lerp(1.2, 0.95, dusk);
    ambient.intensity = THREE.MathUtils.lerp(0.3, 0.5, dusk);

    // 岛的呼吸与自转
    island.position.y = -2.4 + Math.sin(t * 0.28) * 0.35;
    island.rotation.y = t * 0.022;

    // 悬浮碎石缓漂
    for (const shard of shards) {
      shard.userData.angle += dt * shard.userData.speed;
      shard.position.set(
        island.position.x + Math.cos(shard.userData.angle) * shard.userData.radius,
        shard.userData.y + Math.sin(t * 0.3 + shard.userData.angle) * shard.userData.bob,
        island.position.z + Math.sin(shard.userData.angle) * shard.userData.radius,
      );
      shard.rotation.y += dt * 0.05;
    }

    // 飞行者一号绕岛盘旋
    const a = t * 0.16;
    flyer.root.position.set(
      island.position.x + Math.cos(a) * FLYER_ORBIT,
      2.8 + Math.sin(t * 0.45) * 0.5 + Math.sin(t * 0.28) * 0.35,
      island.position.z + Math.sin(a) * FLYER_ORBIT,
    );
    flyer.root.rotation.set(0, Math.PI - a, 0, 'YXZ');
    flyer.root.rotateZ(-0.22); // 向转弯内侧压坡度
    flyer.root.rotateX(Math.sin(t * 0.7) * 0.03);
    flyer.props[0].rotation.z += dt * 11;
    flyer.props[1].rotation.z -= dt * 11;

    // 云雾环绕
    for (const mist of mistRing) {
      mist.userData.angle += dt * mist.userData.speed;
      mist.position.set(
        island.position.x + Math.cos(mist.userData.angle) * mist.userData.radius,
        mist.userData.y + Math.sin(t * 0.28) * 0.3,
        island.position.z + Math.sin(mist.userData.angle) * mist.userData.radius,
      );
    }

    // 远云漂移
    for (const cloud of clouds) {
      cloud.position.x = cloud.userData.baseX + t * cloud.userData.driftSpeed * 0.3;
    }

    // 相机：沿滚动航线飞行 + 开场段保留鼠标视差
    camPath.getPoint(p, camera.position);
    const parallax = Math.max(0, 1 - p * 3); // 只在开场保留视差
    camera.position.x += (Math.sin(t * 0.06) * 1.6 + mouse.x * 2.2) * parallax;
    camera.position.y += -mouse.y * 1.4 * parallax;
    camera.lookAt(targetPath.getPoint(p));

    renderer.render(scene, camera);
  };
  loop();

  return {
    setProgress: (p) => {
      progressTarget = THREE.MathUtils.clamp(p, 0, 1);
    },
    dispose: () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onPointerMove);
      renderer.dispose();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Sprite) {
          (obj as THREE.Mesh).geometry?.dispose?.();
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
