import type * as THREE from 'three';
import type { ExhibitModelDef } from './types';
import { createWrightFlyer, flyerAnnotations } from './wrightFlyer';
import { createB2Spirit, b2Annotations } from './b2Spirit';
import { bell206Annotations, createBell206 } from './bell206';
import { g650Annotations, createG650 } from './g650';
import { b747Annotations, createB747 } from './b747';
import { an124Annotations, createAn124 } from './an124';
import { ah64Annotations, createAh64 } from './ah64';

/** 展品模型注册表：aircraft.model 字段对应这里的 key */
export const modelRegistry: Record<string, ExhibitModelDef> = {
  wrightFlyer: {
    annotations: flyerAnnotations,
    scale: 1,
    baseY: 0,
    controls: [
      { key: 'props', label: { zh: '螺旋桨', en: 'Propellers' }, defaultOn: true },
      { key: 'warp', label: { zh: '机翼扭曲', en: 'Wing warping' }, defaultOn: false },
      { key: 'wires', label: { zh: '张线高亮', en: 'Wires' }, defaultOn: false },
    ],
    create: () => {
      const flyer = createWrightFlyer();
      return {
        root: flyer.root,
        tick(dt, t, state) {
          if (state.props) {
            flyer.props[0].rotation.z += dt * 9;
            flyer.props[1].rotation.z -= dt * 9;
          }
          // 鸭翼与方向舵缓慢摆动，保持"活着"的感觉
          flyer.canard.rotation.x = Math.sin(t * 0.6) * 0.06;
          for (const rudder of flyer.rudders) {
            rudder.rotation.y = Math.sin(t * 0.5 + 1) * 0.08;
          }
          if (state.warp) {
            const angle = Math.sin(t * 1.6) * 0.12;
            flyer.wingTips.left.rotation.x = angle;
            flyer.wingTips.right.rotation.x = -angle;
          } else {
            flyer.wingTips.left.rotation.x *= 0.9;
            flyer.wingTips.right.rotation.x *= 0.9;
          }
          // 张线高亮
          const on = !!state.wires;
          for (const w of flyer.wires) {
            const m = w.material as THREE.MeshStandardMaterial;
            m.emissive.setHex(on ? 0xff7a1a : 0x000000);
            m.emissiveIntensity = on ? 0.9 : 0;
          }
        },
      };
    },
  },

  b2Spirit: {
    annotations: b2Annotations,
    scale: 0.3,
    baseY: 2.2,
    controls: [
      { key: 'surfaces', label: { zh: '舵面', en: 'Control surfaces' }, defaultOn: true },
    ],
    create: () => {
      const b2 = createB2Spirit();
      let openness = 0;
      return {
        root: b2.root,
        tick(dt, t, state) {
          if (state.surfaces) {
            // 升降副翼轻微起伏（电传飞控的微调感）
            b2.elevons.forEach((elev, i) => {
              elev.rotation.x = Math.sin(t * 0.9 + i * 1.3) * 0.07;
            });
            // 阻力方向舵周期性开合
            openness += ((Math.sin(t * 0.35) * 0.5 + 0.5) - openness) * dt * 2;
            for (const { top, bottom } of b2.dragRudders) {
              top.rotation.z = openness * 0.6;
              bottom.rotation.z = -openness * 0.6;
            }
          } else {
            b2.elevons.forEach((elev) => (elev.rotation.x *= 0.9));
            for (const { top, bottom } of b2.dragRudders) {
              top.rotation.z *= 0.9;
              bottom.rotation.z *= 0.9;
            }
          }
        },
      };
    },
  },

  bell206: {
    annotations: bell206Annotations,
    scale: 1.3,
    baseY: 0.4,
    controls: [{ key: 'rotors', label: { zh: '旋翼', en: 'Rotors' }, defaultOn: true }],
    create: createBell206,
  },

  g650: {
    annotations: g650Annotations,
    scale: 0.5,
    baseY: 1.6,
    controls: [{ key: 'surfaces', label: { zh: '舵面', en: 'Control surfaces' }, defaultOn: true }],
    create: createG650,
  },

  b747: {
    annotations: b747Annotations,
    scale: 0.24,
    baseY: 1.8,
    controls: [{ key: 'fans', label: { zh: '发动机风扇', en: 'Engine fans' }, defaultOn: true }],
    create: createB747,
  },

  an124: {
    annotations: an124Annotations,
    scale: 0.21,
    baseY: 2.2,
    controls: [
      { key: 'fans', label: { zh: '发动机风扇', en: 'Engine fans' }, defaultOn: true },
      { key: 'visor', label: { zh: '机头舱门', en: 'Nose door' }, defaultOn: false },
    ],
    create: createAn124,
  },

  ah64: {
    annotations: ah64Annotations,
    scale: 0.95,
    baseY: 0.5,
    controls: [{ key: 'rotors', label: { zh: '旋翼', en: 'Rotors' }, defaultOn: true }],
    create: createAh64,
  },
};
