// 极简 i18n：中/英双语，localStorage 持久化，切换时派发事件触发重渲染。

export type Lang = 'zh' | 'en';

export interface LocalText {
  zh: string;
  en: string;
}

const KEY = 'fm-lang';
// 支持 ?lang=en 链接直接指定语言
const urlLang = new URLSearchParams(window.location.search).get('lang');
let current: Lang = urlLang === 'en' || urlLang === 'zh' ? urlLang : (localStorage.getItem(KEY) as Lang) === 'en' ? 'en' : 'zh';

export function getLang(): Lang {
  return current;
}

export function setLang(lang: Lang): void {
  if (lang === current) return;
  current = lang;
  localStorage.setItem(KEY, lang);
  window.dispatchEvent(new CustomEvent('langchange'));
}

/** 取一段双语文本 */
export function lt(text: LocalText): string {
  return current === 'en' ? text.en : text.zh;
}

/** UI 固定文案 */
export const ui = {
  museumName: { zh: '飞行博物馆', en: 'Flight Museum' },
  eyebrow: { zh: '3D 飞机知识博物馆', en: 'Procedural Aircraft Museum' },
  heroTitle: { zh: '飞行博物馆', en: 'FLIGHT MUSEUM' },
  heroLede: {
    zh: '从 1903 年小鹰镇海滩上的 59 秒，到今天横跨大洋的钢铁之翼。这里用代码复刻人类飞行史上的著名飞机，一架一架，慢慢建馆。',
    en: 'From 59 seconds over a Kitty Hawk beach in 1903 to steel wings crossing oceans today. We rebuild history’s famous aircraft in code — one at a time.',
  },
  visitFeatured: { zh: '参观镇馆之宝', en: 'Visit the centerpiece' },
  readHistory: { zh: '先读一段飞机简史', en: 'Read a short history' },
  onDisplay: { zh: '当前展出', en: 'Now on display' },
  enterHall: { zh: '进入展厅', en: 'Enter the hall' },
  interactive: { zh: '可 360° 交互参观', en: 'Interactive 360° exhibit' },
  sixHalls: { zh: '六大展厅', en: 'Six Halls' },
  building: { zh: '陆续筹建中', en: 'under construction' },
  wip: { zh: '筹备中', en: 'Coming soon' },
  reading: { zh: '文字导览', en: 'Reading Room' },
  startReading: { zh: '开始阅读', en: 'Start reading' },
  footer: {
    zh: '飞行博物馆 · 以 Three.js 程序化建模致敬每一双翅膀',
    en: 'Flight Museum — a Three.js tribute to every wing that ever flew',
  },
  backToMuseum: { zh: '返回博物馆', en: 'Back to museum' },
  museum: { zh: '博物馆', en: 'Museum' },
  firstFlight: { zh: '年首飞', en: 'first flight' },
  intro: { zh: '展品介绍', en: 'About this exhibit' },
  specs: { zh: '基本参数', en: 'Specifications' },
  scrollHint: { zh: '向下滚动', en: 'Scroll' },
  dragHint: { zh: '拖拽环绕 · 滚轮缩放 · 点击标注圆点了解结构', en: 'Drag to orbit · Scroll to zoom · Click a dot to learn the structure' },
  ctrlTurntable: { zh: '转台', en: 'Turntable' },
  ctrlProps: { zh: '螺旋桨', en: 'Propellers' },
  ctrlWarp: { zh: '机翼扭曲', en: 'Wing warping' },
  ctrlWires: { zh: '张线高亮', en: 'Wires' },
  ctrlLabels: { zh: '标注', en: 'Labels' },
  ctrlReset: { zh: '重置视角', en: 'Reset view' },
} satisfies Record<string, LocalText>;

export type UiKey = keyof typeof ui;

export function t(key: UiKey): string {
  return lt(ui[key]);
}
