import { trainingApi } from './training.js';
import { icon } from './icons.js';
import { attribute, esc, localizePage, message, setAttributeMessage } from './i18n.js?v=20261204-state-images';

export const archives = ['courses', 'programs'];
export const url = (path, parameters = {}) => {
  const query = new URLSearchParams(Object.entries(parameters).filter(([, value]) => value !== undefined && value !== null && value !== ''));
  if (path.startsWith('/api/')) return path + (query.size ? `?${query}` : '');
  if (path !== '/') query.set('view', path.slice(1));
  return './' + (query.size ? `?${query}` : '');
};
export const href = (...args) => esc(url(...args));

export function brand({ admin = false } = {}) {
  return `<a class="brand" href="${href('/')}" ${attribute('aria-label', admin ? 'adminTitle' : 'studentBrandLabel')}>
    <span class="brand-mark">
      <img class="logo-dark" src="../assets/branding/hyperteam-logo-gold.png" alt="" width="1983" height="3187">
      <img class="logo-light" src="../assets/branding/hyperteam-logo-gradient.png" alt="" width="1983" height="3187">
    </span>
    <span><strong>${message(admin ? 'adminTitle' : 'portalTitle')}</strong><small class="english" lang="en" dir="ltr">HYPER TEAM</small></span>
  </a>`;
}

export function settings() {
  const { lang, dataset } = document.documentElement;
  const themeLabel = dataset.theme === 'dark' ? 'switchLight' : 'switchDark';
  return `<div class="header-settings" role="group" ${attribute('aria-label', 'preferences')}>
    <div class="language-settings" dir="ltr" role="group" ${attribute('aria-label', 'language')}>
      <button type="button" data-language="en" aria-pressed="${lang === 'en'}" ${attribute('aria-label', 'english')}>EN</button>
      <button type="button" data-language="ar" aria-pressed="${lang === 'ar'}" ${attribute('aria-label', 'arabic')}>AR</button>
    </div>
    <button class="theme-toggle icon-button" type="button" data-theme-toggle
      ${attribute('aria-label', themeLabel)} ${attribute('title', themeLabel)}>
      <span class="theme-sun">${icon('sun', 19)}</span><span class="theme-moon">${icon('moon', 19)}</span>
    </button>
  </div>`;
}

export function wireSettings() {
  const root = document.documentElement;
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-language], [data-theme-toggle]');
    if (!button) return;
    if (button.dataset.language) window.setPortalPreference('language', button.dataset.language);
    else window.setPortalPreference('theme', root.dataset.theme === 'dark' ? 'light' : 'dark');
  });
  document.addEventListener('portal-preferences', () => {
    localizePage();
    for (const button of document.querySelectorAll('[data-language]')) {
      button.setAttribute('aria-pressed', String(button.dataset.language === root.lang));
    }
    const toggle = document.querySelector('[data-theme-toggle]');
    const label = root.dataset.theme === 'dark' ? 'switchLight' : 'switchDark';
    if (toggle) {
      setAttributeMessage(toggle, 'aria-label', label);
      setAttributeMessage(toggle, 'title', label);
    }
  });
  localizePage();
}

export const api = trainingApi;

export function state({ title, text, icon: symbol = 'folder', error = false, action = '' }) {
  return `<div class="state-box${error ? ' state-error' : ''}" ${error ? 'role="alert"' : ''}>
    <span class="tile-icon">${icon(symbol, 24)}</span>
    <h3>${message(title)}</h3>${text ? `<p>${message(text)}</p>` : ''}${action}
  </div>`;
}
export const loading = () => `<div class="skeleton" aria-busy="true" ${attribute('aria-label', 'loading')}><i></i><i></i><i></i></div>`;
export const retryButton = () => `<button class="button button-secondary" data-retry type="button">${message('retry')}</button>`;

export function crumbs(entries) {
  return `<nav class="crumbs" ${attribute('aria-label', 'breadcrumb')}><ol>${entries.map(([label, link], index) =>
    `<li>${index ? icon('chevron', 14) : icon('home', 16)}${link
      ? `<a href="${esc(link)}"><bdi>${label}</bdi></a>`
      : `<span aria-current="page"><bdi>${label}</bdi></span>`}</li>`).join('')}</ol></nav>`;
}

export function archiveCrumbs(archive, path, link, root = [message('home'), url('/')], tail = null) {
  const segments = path ? path.split('/') : [];
  return crumbs([root, [message(archive), segments.length || tail ? link('') : null],
    ...segments.map((part, index) => [
      esc(part), index < segments.length - 1 || tail ? link(segments.slice(0, index + 1).join('/')) : null,
    ]), ...(tail ? [[tail, null]] : [])]);
}

export function pagination({ page, pageSize, total }, link) {
  const last = Math.ceil(total / pageSize);
  if (last < 2) return '';
  return `<nav class="pagination" ${attribute('aria-label', 'pagination')}>
    ${page > 1 ? `<a class="button button-secondary" href="${esc(link(page - 1))}">${message('previous')}</a>` : ''}
    ${message('pageOf', { page, last })}
    ${page < last ? `<a class="button button-secondary" href="${esc(link(page + 1))}">${message('next')}</a>` : ''}
  </nav>`;
}
