import type { Article } from '../data/articles';
import { lt, t } from '../i18n';

/** 文字导览页 */
export function renderArticle(root: HTMLElement, article: Article): void {
  root.innerHTML = `
    <div class="article-page">
      <nav class="article-nav">
        <a class="btn-ghost small" href="#/">← ${t('backToMuseum')}</a>
      </nav>
      <article class="article">
        <header>
          <h1>${lt(article.title)}</h1>
          <p class="lede">${lt(article.subtitle)}</p>
        </header>
        ${article.sections
          .map(
            (s) => `
          <section>
            <h2>${lt(s.heading)}</h2>
            ${s.paragraphs.map((p) => `<p>${lt(p)}</p>`).join('')}
          </section>`,
          )
          .join('')}
      </article>
    </div>
  `;
}
