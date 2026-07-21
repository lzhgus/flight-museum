import type * as THREE from 'three';
import type { LocalText } from '../i18n';

/** 结构标注（位置为模型局部坐标） */
export interface Annotation {
  key: string;
  name: LocalText;
  desc: LocalText;
  position: [number, number, number];
}

/** 展品页模型专属控制按钮（转台/标注/重置为通用按钮，不在此列） */
export interface ControlDef {
  key: string;
  label: LocalText;
  defaultOn: boolean;
}

export interface ExhibitModelInstance {
  root: THREE.Group;
  /** 每帧驱动模型动画；state 为各控制按钮的开关状态 */
  tick(dt: number, t: number, state: Record<string, boolean>): void;
}

/** 一个可展出的模型：几何工厂 + 标注 + 控制按钮 + 展示参数 */
export interface ExhibitModelDef {
  annotations: Annotation[];
  controls: ControlDef[];
  /** 统一缩放（让翼展差异巨大的飞机在展厅里尺寸相近） */
  scale: number;
  /** 模型在场景中的悬浮高度 */
  baseY: number;
  create(): ExhibitModelInstance;
}
