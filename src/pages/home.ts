import { aircraftList, categories } from '../data/aircraft';
import { articles } from '../data/articles';
import { t, lt } from '../i18n';
import { createHeroScene, type HeroScene } from '../scene/heroScene';

/** 首页：天空之城 3D 开场 + 展品与展厅入口 */
export function renderHome(root: HTMLElement): () => void {
  const featured = aircraftList.filter((a) => a.model);
  const centerpiece = featured[0];

  root.innerHTML = `
    <div class="home-v2">
      <section class="hero-v2">
        <canvas class="hero-canvas"></canvas>
        <div class="hud-frame" aria-hidden="true">
          <i class="corner tl"></i><i class="corner tr"></i>
          <i class="corner bl"></i><i class="corner br"></i>
          <span class="hud-tag hud-left">PROCEDURAL&nbsp;3D&nbsp;·&nbsp;THREE.JS</span>
          <span class="hud-tag hud-right">N36°04′&nbsp;W76°21′&nbsp;KITTY&nbsp;HAWK</span>
        </div>
        <div class="hero-content">
          <p class="hero-eyebrow">${t('eyebrow')}</p>
          <h1>${t('heroTitle')}</h1>
          <p class="hero-lede">${t('heroLede')}</p>
          <div class="hero-actions">
            ${centerpiece ? `<a class="btn-primary" href="#/exhibit/${centerpiece.id}">${t('visitFeatured')} · ${lt({ zh: centerpiece.name, en: centerpiece.nameEn })}</a>` : ''}
            <a class="btn-ghost" href="#/article/history">${t('readHistory')}</a>
          </div>
        </div>
        <div class="scroll-hint"><span>${t('scrollHint')}</span><i></i></div>
      </section>

      ${
        featured.length
          ? `<section class="featured container">
              ${featured
                .map(
                  (a) => `
                <a class="featured-card" href="#/exhibit/${a.id}">
                  <div class="featured-badge">${t('onDisplay')}</div>
                  <div class="featured-body">
                    <div>
                      <h2>${lt({ zh: a.name, en: a.nameEn })} <span>${lt({ zh: a.nameEn, en: a.name })}</span></h2>
                      <p>${lt(a.tagline)}</p>
                      <p class="featured-meta">${lt(a.country)} · ${a.year} ${t('firstFlight')} · ${t('interactive')}</p>
                    </div>
                    <div class="featured-cta">${t('enterHall')} →</div>
                  </div>
                </a>`,
                )
                .join('')}
            </section>`
          : ''
      }

      <section class="categories container">
        <h2 class="section-title">${t('sixHalls')}<span>（${t('building')}）</span></h2>
        <div class="card-grid">
          ${categories
            .map((c, i) => {
              const exhibit = aircraftList.find((a) => a.category === c.id && a.model);
              if (exhibit) {
                return `
            <a class="card link-card" href="#/exhibit/${exhibit.id}">
              <span class="card-index">0${i + 1}</span>
              <h3>${lt(c.name)}</h3>
              <p>${lt(c.desc)}</p>
              <span class="live-tag">${t('onDisplay')} · ${lt({ zh: exhibit.name, en: exhibit.nameEn })}</span>
            </a>`;
              }
              return `
            <div class="card is-wip">
              <span class="card-index">0${i + 1}</span>
              <h3>${lt(c.name)}</h3>
              <p>${lt(c.desc)}</p>
              <span class="wip-tag">${t('wip')}</span>
            </div>`;
            })
            .join('')}
        </div>
      </section>

      <section class="reading container">
        <h2 class="section-title">${t('reading')}</h2>
        <div class="card-grid two">
          ${articles
            .map(
              (a) => `
            <a class="card link-card" href="#/article/${a.id}">
              <h3>${lt(a.title)}</h3>
              <p>${lt(a.subtitle)}</p>
              <span class="link-more">${t('startReading')} →</span>
            </a>`,
            )
            .join('')}
        </div>
      </section>

      <footer class="site-footer">${t('footer')}</footer>
    </div>
  `;

  const canvas = root.querySelector<HTMLCanvasElement>('.hero-canvas')!;
  const hero: HeroScene = createHeroScene(canvas);

  // 滚动驱动：镜头沿航线飞行，开场文字随滚动淡出
  const heroContent = root.querySelector<HTMLElement>('.hero-content')!;
  const hudFrame = root.querySelector<HTMLElement>('.hud-frame')!;
  const scrollHint = root.querySelector<HTMLElement>('.scroll-hint')!;
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? window.scrollY / max : 0;
      hero.setProgress(p);
      const fade = Math.max(0, 1 - window.scrollY / (window.innerHeight * 0.55));
      heroContent.style.opacity = String(fade);
      heroContent.style.transform = `translate(-50%, calc(-50% - ${window.scrollY * 0.3}px))`;
      hudFrame.style.opacity = String(fade);
      scrollHint.style.opacity = String(Math.max(0, 1 - window.scrollY / 120));
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  return () => {
    window.removeEventListener('scroll', onScroll);
    hero.dispose();
  };
}
