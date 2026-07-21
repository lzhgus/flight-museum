import * as THREE from 'three';
import type { Aircraft } from '../data/aircraft';
import { createStage, type Stage } from '../scene/stage';
import { modelRegistry } from '../models/registry';
import { lt, t } from '../i18n';

/**
 * 展品页：全屏 3D 场景 + 覆盖式 UI。
 * 模型、标注、控制按钮全部由 modelRegistry 驱动，新增飞机只需注册模型。
 * 返回清理函数，路由离开时调用。
 */
export function renderExhibit(root: HTMLElement, aircraft: Aircraft): () => void {
  const def = modelRegistry[aircraft.model!];
  const displayName = lt({ zh: aircraft.name, en: aircraft.nameEn });
  const displayNameAlt = lt({ zh: aircraft.nameEn, en: aircraft.name });

  const modelButtons = def.controls
    .map(
      (c) =>
        `<button data-action="${c.key}" class="${c.defaultOn ? 'is-on' : ''}" aria-pressed="${c.defaultOn}">${lt(c.label)}</button>`,
    )
    .join('');

  root.innerHTML = `
    <div class="exhibit">
      <canvas class="exhibit-canvas"></canvas>

      <header class="exhibit-header glass">
        <a class="back" href="#/">← ${t('museum')}</a>
        <div>
          <h1>${displayName} <span>${displayNameAlt}</span></h1>
          <p>${lt(aircraft.country)} · ${aircraft.year} ${t('firstFlight')}</p>
        </div>
      </header>

      <button class="panel-toggle glass" aria-label="toggle panel">›</button>
      <aside class="info-panel glass">
        <h2>${t('intro')}</h2>
        ${lt({ zh: aircraft.intro.zh.join('\n'), en: aircraft.intro.en.join('\n') })
          .split('\n')
          .map((p) => `<p>${p}</p>`)
          .join('')}
        <h2>${t('specs')}</h2>
        <table>
          ${aircraft.specs.map((s) => `<tr><th>${lt(s.key)}</th><td>${lt(s.value)}</td></tr>`).join('')}
        </table>
      </aside>

      <div class="annotation-layer"></div>
      <div class="annotation-popover glass" hidden>
        <h3></h3>
        <p></p>
      </div>

      <nav class="control-bar glass" aria-label="scene controls">
        <button data-action="turntable" class="is-on" aria-pressed="true">${t('ctrlTurntable')}</button>
        ${modelButtons}
        <button data-action="labels" class="is-on" aria-pressed="true">${t('ctrlLabels')}</button>
        <button data-action="reset">${t('ctrlReset')}</button>
      </nav>

      <div class="hint">${t('dragHint')}</div>
    </div>
  `;

  const canvas = root.querySelector<HTMLCanvasElement>('.exhibit-canvas')!;
  const stage: Stage = createStage(canvas);

  // 调试：hash 中带 cam=x,y,z 时固定相机（用于截图校对轮廓）
  const camMatch = window.location.hash.match(/cam=([-\d.,]+)/);
  if (camMatch) {
    const [x, y, z] = camMatch[1].split(',').map(Number);
    stage.camera.position.set(x, y, z);
  }

  // ---- 模型 ----
  const instance = def.create();
  instance.root.scale.setScalar(def.scale);
  instance.root.position.y = def.baseY;
  stage.scene.add(instance.root);

  // ---- 状态 ----
  const state: Record<string, boolean> = { turntable: true, labels: true };
  for (const c of def.controls) state[c.key] = c.defaultOn;
  stage.controls.autoRotate = state.turntable;

  // ---- 每帧动画 ----
  stage.onTick((dt, t) => instance.tick(dt, t, state));

  // ---- 结构标注 ----
  const labelLayer = root.querySelector<HTMLDivElement>('.annotation-layer')!;
  const popover = root.querySelector<HTMLDivElement>('.annotation-popover')!;
  const labelEls: { el: HTMLButtonElement; anchor: THREE.Vector3 }[] = [];
  for (const a of def.annotations) {
    const el = document.createElement('button');
    el.className = 'annotation-dot';
    el.innerHTML = `<i></i><span>${lt(a.name)}</span>`;
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      popover.querySelector('h3')!.textContent = lt(a.name);
      popover.querySelector('p')!.textContent = lt(a.desc);
      popover.hidden = false;
      const rect = el.getBoundingClientRect();
      const host = labelLayer.getBoundingClientRect();
      popover.style.left = `${Math.min(rect.left - host.left + 16, host.width - 300)}px`;
      popover.style.top = `${Math.max(rect.top - host.top - 8, 12)}px`;
    });
    labelLayer.appendChild(el);
    labelEls.push({ el, anchor: new THREE.Vector3(...a.position) });
  }
  const closePopover = () => {
    popover.hidden = true;
  };
  canvas.addEventListener('pointerdown', closePopover);

  const projected = new THREE.Vector3();
  stage.onTick(() => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    for (const { el, anchor } of labelEls) {
      if (!state.labels) {
        el.style.display = 'none';
        continue;
      }
      projected.copy(anchor).applyMatrix4(instance.root.matrixWorld).project(stage.camera);
      const behind = projected.z > 1;
      if (behind) {
        el.style.display = 'none';
        continue;
      }
      el.style.display = '';
      el.style.left = `${(projected.x * 0.5 + 0.5) * w}px`;
      el.style.top = `${(-projected.y * 0.5 + 0.5) * h}px`;
    }
  });

  // ---- 控制条 ----
  const bar = root.querySelector('.control-bar')!;
  bar.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-action]');
    if (!btn) return;
    const action = btn.dataset.action!;
    if (action === 'reset') {
      stage.camera.position.set(12, 5, -14);
      stage.controls.target.set(0, 1.6, 0);
      return;
    }
    state[action] = !state[action];
    if (action === 'turntable') stage.controls.autoRotate = state.turntable;
    if (action === 'labels' && !state.labels) closePopover();
    btn.classList.toggle('is-on');
    btn.setAttribute('aria-pressed', String(state[action]));
  });

  // ---- 信息面板收起 ----
  const panel = root.querySelector<HTMLElement>('.info-panel')!;
  const panelToggle = root.querySelector<HTMLButtonElement>('.panel-toggle')!;
  panelToggle.addEventListener('click', () => {
    const collapsed = panel.classList.toggle('is-collapsed');
    panelToggle.classList.toggle('is-collapsed', collapsed);
    panelToggle.textContent = collapsed ? '‹' : '›';
  });

  return () => {
    canvas.removeEventListener('pointerdown', closePopover);
    stage.dispose();
  };
}
