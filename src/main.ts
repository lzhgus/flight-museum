import './style.css';
import { findAircraft } from './data/aircraft';
import { findArticle } from './data/articles';
import { getLang, setLang } from './i18n';
import { renderHome } from './pages/home';
import { renderArticle } from './pages/article';
import { renderExhibit } from './pages/exhibit';

const app = document.querySelector<HTMLDivElement>('#app')!;

// 全局语言切换按钮（右上角）
const langBtn = document.createElement('button');
langBtn.className = 'lang-toggle glass';
langBtn.setAttribute('aria-label', 'Switch language / 切换语言');
langBtn.addEventListener('click', () => setLang(getLang() === 'zh' ? 'en' : 'zh'));
document.body.appendChild(langBtn);

function syncLangBtn(): void {
  langBtn.textContent = getLang() === 'zh' ? 'EN' : '中';
}

let cleanup: (() => void) | null = null;

function route(): void {
  cleanup?.();
  cleanup = null;
  window.scrollTo(0, 0);
  syncLangBtn();

  const hash = window.location.hash.replace(/^#\/?/, '');
  const [page, id] = hash.split('/');

  if (page === 'exhibit' && id) {
    const aircraft = findAircraft(id.split('?')[0]);
    if (aircraft?.model) {
      cleanup = renderExhibit(app, aircraft);
      return;
    }
  }

  if (page === 'article' && id) {
    const article = findArticle(id);
    if (article) {
      renderArticle(app, article);
      return;
    }
  }

  const homeCleanup = renderHome(app);
  cleanup = homeCleanup ?? null;
}

window.addEventListener('hashchange', route);
window.addEventListener('langchange', route);
route();
