import { portalImages, showStateImage } from "../lab-state-images.js";
import { officeReferences } from "../office-photos.js";
import { officeNetwork as office } from '../office-network.js';
import { scenario, scenarioOptions, changeScenario, downloadSample } from './training.js?v=20261204-state-images';
import { icon } from './icons.js';
import { attribute, errorKey, esc, message as m, setMessage, t } from './i18n.js?v=20261204-state-images';
import { api, archiveCrumbs, archives, brand, crumbs, href, loading, pagination, retryButton,
  settings, state, url, wireSettings } from './ui.js';

const app = document.querySelector('#app');
const locationParams = new URLSearchParams(location.search);
const page = Number(locationParams.get('page') || 1);
const route = locationParams.get('view') ?? '';
const activeArchive = archives.includes(route) ? route : null;
const q = (locationParams.get('q') || '').slice(0, 120);
const scope = locationParams.get('scope');
const folderScope = locationParams.get('folder') || '';
const path = locationParams.get('path') || '';

function header() {
  return `<header class="site-header"><div class="container header-inner">
    ${brand()}
    <nav class="main-nav" ${attribute('aria-label', 'mainNavigation')}>
      ${['', ...archives].map(key =>
        `<a href="${href(`/${key}`)}" ${key === route ? 'aria-current="page"' : ''}>${m(key || 'home')}</a>`).join('')}
    </nav>
    <div class="header-actions">
      <span class="connection">${icon('network', 17)} ${m('officeNetwork')}</span>
      ${settings()}
    </div>
  </div></header>`;
}

function footer() {
  return `<footer class="site-footer"><div class="container footer-inner">
    <div><strong>HyperTeam</strong><span class="footer-divider"></span>${m('institution')}</div>
    <span id="sync-time" class="footer-sync">${icon('clock', 16)} ${m('catalogStatusLoading')}</span>
  </div></footer>`;
}

function searchForm({ archive, folder = '', small = false, value = '' } = {}) {
  const searchKey = { courses: 'searchCourses', programs: 'searchPrograms' }[archive] || 'searchArchive';
  return `<form class="search-bar ${small ? 'search-small' : ''}" action="./" role="search">
    ${archive ? `<input name="scope" type="hidden" value="${esc(archive)}">` : ''}
    ${folder ? `<input name="folder" type="hidden" value="${esc(folder)}">` : ''}
    ${icon('search', 22)}
    <label class="sr-only" for="search-field">${m(searchKey)}</label>
    <input id="search-field" name="q" type="search" dir="auto" maxlength="120"
      ${attribute('placeholder', searchKey + 'Placeholder')} value="${esc(value)}" autocomplete="off" required>
    <button class="button button-primary" type="submit">${m('search')}</button>
    <ul class="search-suggestions" hidden></ul>
  </form>`;
}

function wireSearchSuggestions() {
  const input = document.querySelector('#search-field');
  if (!input) return;
  const form = input.form;
  const list = form.querySelector('.search-suggestions');
  form.addEventListener('submit', event => {
    event.preventDefault();
    location.assign(url('/search', Object.fromEntries(new FormData(form))));
  });
  const scope = form.elements.namedItem('scope')?.value;
  const folder = form.elements.namedItem('folder')?.value;
  let timer, pending;
  function close() {
    clearTimeout(timer);
    pending?.abort();
    list.hidden = true;
    list.replaceChildren();
  }
  input.addEventListener('input', () => {
    close();
    const q = input.value.trim();
    if ([...q].length < 2) return;
    timer = setTimeout(async () => {
      const request = new AbortController();
      pending = request;
      try {
        const { suggestions } = await api(url('/api/search/suggestions', { q, scope, folder }), { signal:request.signal });
        if (request.signal.aborted) return;
        for (const name of suggestions) {
          const option = document.createElement('li');
          const button = document.createElement('button');
          button.type = 'button';
          button.dir = 'auto';
          button.textContent = name;
          button.onclick = () => {
            input.value = name.slice(0,input.maxLength);
            form.requestSubmit();
          };
          option.append(button);
          list.append(option);
        }
        list.hidden = list.childElementCount === 0;
      } catch {
        // The ordinary search form remains available.
      }
    }, 180);
  });
  form.addEventListener('focusout', event => {
    if (!form.contains(event.relatedTarget)) close();
  });
  form.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !list.hidden) {
      event.preventDefault();
      input.focus();
      close();
    }
  });
}

function home() {
  return `<main id="main" class="container page-main home-main">
    <section class="hero">
      <div class="hero-copy">
        <span class="eyebrow">${icon('archive', 18)} ${m('hyperteamArchive')}</span>
        <h1>${m('portalTitle')}</h1>
        <p>${m('heroDescription')}</p>
        ${searchForm()}
      </div>
      <div class="hero-art" aria-hidden="true">
        <div class="orbit orbit-one"></div><div class="orbit orbit-two"></div><div class="orbit orbit-three"></div>
        <i class="orbit-point point-one"></i><i class="orbit-point point-two"></i><i class="orbit-point point-three"></i>
        <img src="../assets/branding/hyperteam-logo-gold.png" alt="" width="1983" height="3187">
      </div>
    </section>
    <section class="home-sections" aria-labelledby="archive-title">
      <div class="section-heading"><h2 id="archive-title">${m('browseArchive')}</h2></div>
      <div class="archive-cards">${archives.map(key =>
        `<a href="${href(`/${key}`)}" class="archive-card archive-${key}">
          <span class="tile-icon">${icon(key, 28)}</span>
          <div><h3>${m(key)}</h3><p>${m(key + 'Description')}</p></div>
          <span class="card-go">${icon('chevron', 19)}</span>
        </a>`).join('')}</div>
    </section>
    <aside class="info-strip">${icon('network', 22)}<p>${m('offlineNotice')}</p></aside>
  </main>`;
}

function explorer(archive) {
  const navigate = next => url(`/${archive}`, { path: next });
  const parent = path.split('/').slice(0, -1).join('/');
  const folder = path.split('/').at(-1);
  return `<main id="main" class="container page-main">
    ${archiveCrumbs(archive, path, navigate)}
    <section class="page-banner">
      <div class="banner-identity"><span class="tile-icon">${icon(archive, 29)}</span><div><h1>${m(archive)}</h1><p>${m(archive + 'Description')}</p></div></div>
      ${searchForm({ archive, folder:path, small: true })}
    </section>
    <section class="panel explorer-panel" aria-labelledby="directory-heading">
      <div class="panel-header"><div><h2 id="directory-heading">${folder ? `<bdi>${esc(folder)}</bdi>` : m('foldersAndFiles')}</h2><p id="directory-count" class="muted"></p></div>
      ${path ? `<a class="button button-secondary" href="${href(`/${archive}`, { path: parent })}">${icon('up', 18)} ${m('parentFolder')}</a>` : ''}</div>
      <div id="entries">${loading()}</div>
    </section>
  </main>`;
}

function explorerRows(data, archive) {
  const base = `/${archive}`;
  if (!data.entries.length) return state({ title: 'emptyFolder', text: 'emptyFolderHelp' }) +
    pagination(data, next => url(base, { path, page: next }));
  return `<div class="list-heading file-grid"><span>${m('name')}</span><span>${m('type')}</span><span>${m('size')}</span><span>${m('action')}</span></div>
    <ul class="file-list">${data.entries.map(entry => {
      const folder = entry.kind === 'folder';
      const target = folder ? href(base, { path: entry.path }) : href('/file', { archive, path: entry.path });
      return `<li class="file-grid file-row">
        <a class="file-name" href="${target}"><span class="tile-icon small">${icon(folder ? 'folder' : 'file', 20)}</span><bdi>${esc(entry.name)}</bdi></a>
        <span class="file-type">${folder ? m('folder') : `<bdi class="type-tag">${entry.extension ? esc(entry.extension) : m('file')}</bdi>`}</span>
        <span class="file-size"><bdi>${folder ? '—' : m('fileSize', { value: entry.size })}</bdi></span>
        ${folder
          ? `<a class="button button-plain" href="${target}">${m('open')} ${icon('chevron', 15)}</a>`
          : entry.direct && !entry.download ? '<span class="row-placeholder">—</span>' : `<a class="button button-secondary" href="${target}">${icon('download', 17)} ${m('download')}</a>`}
      </li>`;
    }).join('')}</ul>${pagination(data, next => url(base, { path, page: next }))}`;
}

async function loadExplorer(archive) {
  const node = document.querySelector('#entries');
  node.innerHTML = loading();
  try {
    const data = await api(url('/api/browse', { archive, path, page }));
    setMessage(document.querySelector('#directory-count'), 'items', { count: data.total });
    node.innerHTML = (data.nasOffline ? `<div class="info-strip" role="status">${icon('alert',18)}<p>${m('offline')}</p></div>` : '') +
      explorerRows(data, archive);
  } catch (error) {
    node.innerHTML = state({ title: 'browseError', text: errorKey(error), icon: 'alert', error: true, action: retryButton() });
    node.querySelector('[data-retry]').onclick = () => loadExplorer(archive);
  }
}

function resultsPage() {
  const picked = archives.includes(scope) ? scope : '';
  const scopeDescription = { courses: 'scopeCourses', programs: 'scopePrograms' }[picked] || 'searchAllSections';
  return `<main id="main" class="container page-main">
    ${crumbs([[m('home'), url('/')], ...(picked ? [[m(picked), url(`/${picked}`)]] : []), [m('searchResults'), null]])}
    <section class="page-banner">
      <div class="banner-identity"><span class="tile-icon">${icon('search', 29)}</span><div><h1>${m('searchResults')}</h1><p>${m(scopeDescription)}</p></div></div>
      ${searchForm({ archive: picked, folder:folderScope, value: q, small: true })}
    </section>
    <section class="panel search-panel" aria-labelledby="results-heading">
      <div class="panel-header result-header">
        <div><h2 id="results-heading">${q ? `<bdi>${esc(q)}</bdi>` : m('catalog')}</h2><p id="result-count" class="muted"></p></div>
        <nav class="segmented" ${attribute('aria-label', 'searchScope')}>${['', ...archives].map(key =>
          `<a href="${href('/search', { q, scope: key })}" ${key === picked ? 'aria-current="page"' : ''}>${m(key || 'all')}</a>`).join('')}</nav>
      </div>
      <div id="results">${loading()}</div>
    </section>
  </main>`;
}

const availabilityIcons = { available:'check', unavailable:'alert', unverified:'clock', offline:'alert', missing:'alert', stale:'clock' };
async function loadResults() {
  const node = document.querySelector('#results');
  node.innerHTML = loading();
  if (!q.trim()) {
    node.innerHTML = state({ title: 'searchCatalog', text: 'searchCatalogHelp', icon: 'search' });
    return;
  }
  try {
    const data = await api(url('/api/search', { q, scope, folder:folderScope, page }));
    setMessage(document.querySelector('#result-count'), 'results', { count: data.total });
    if (!data.results.length) {
      node.innerHTML = state({ title: 'noResults', text: 'noResultsHelp', icon: 'search' }) +
        pagination(data, next => url('/search', { q, scope, folder:folderScope, page: next }));
      return;
    }
    node.innerHTML = `<ul class="file-list">${data.results.map(item => {
      const size = item.size !== null ? m('fileSize', { value: item.size }) : esc(item.sizeLabel);
      return `<li class="result-row"><div class="file-name">
        <span class="tile-icon small">${icon(item.archive, 21)}</span>
        <div><strong><bdi>${esc(item.title)}</bdi></strong><p class="muted">${m(item.archive)}
          ${item.category ? ` · <bdi>${esc(item.category)}</bdi>` : ''}
          ${size ? ` · <bdi>${size}</bdi>` : ''}</p></div>
      </div><span class="status status-${item.availability}">${icon(availabilityIcons[item.availability], 15)} ${m(item.availability)}</span>
      ${item.kind === 'folder' ? `<a class="button button-secondary" href="${href('/'+item.archive,{path:item.path})}">${m('open')}</a>`
        : `<a class="button button-secondary" href="${href('/file',{archive:item.archive,path:item.path})}">${m('fileDetails')}</a>`}</li>`;
    }).join('')}</ul>${pagination(data, next => url('/search', { q, scope, folder:folderScope, page: next }))}`;
  } catch (error) {
    node.innerHTML = state({ title: 'searchError', text: errorKey(error), icon: 'alert', error: true, action: retryButton() });
    node.querySelector('[data-retry]').onclick = loadResults;
  }
}

function filePage() {
  const archive = locationParams.get('archive');
  const filename = path.split('/').at(-1);
  const directory = path.split('/').slice(0, -1).join('/');
  return `<main id="main" class="container page-main">
    ${archives.includes(archive)
      ? archiveCrumbs(archive, directory, next => url(`/${archive}`, { path: next }), undefined, filename ? esc(filename) : m('file'))
      : crumbs([[m('home'), url('/')], [m('file'), null]])}
    <section class="panel detail-panel" id="file-detail" ${attribute('aria-label', 'fileDetails')}>${loading()}</section>
  </main>`;
}

async function loadFile() {
  const archive = locationParams.get('archive');
  const node = document.querySelector('#file-detail');
  node.innerHTML = loading();
  try {
    const file = await api(url('/api/file', { archive, path }));
    const download = file.availability === 'available';
    const availability = file.availability || 'available';
    node.innerHTML = `<span class="tile-icon">${icon('file', 30)}</span><h1><bdi>${esc(file.name)}</bdi></h1>
      <p class="muted">${m(file.archive)} · <bdi>${m('fileSize', { value: file.size })}</bdi></p>
      <span class="status status-${availability}">${icon(availabilityIcons[availability], 17)} ${m(availability)}</span>
      ${download ? `<div class="detail-actions"><button type="button" id="download-link" class="button button-primary">${icon('download', 20)} ${m('trainingDownload')}</button></div>` : ''}
      <p class="muted" id="download-note" aria-live="polite">${m('trainingFileNote')}</p>`;
    node.querySelector('#download-link')?.addEventListener('click', () => {
      const completed=downloadSample(file);
      setMessage(document.querySelector('#download-note'), completed?'trainingDownloaded':'trainingInterrupted');
      showStateImage(document.querySelector('#portal-state-image'),portalImages[completed?'success':'interrupted']);
    });
  } catch (error) {
    node.innerHTML = state({ title: 'fileError', text: errorKey(error), icon: 'alert', error: true, action: retryButton() });
    node.querySelector('[data-retry]').onclick = loadFile;
  }
}

function trainingBanner() {
  return `<aside class="container training-strip" ${attribute('aria-label','trainingOnly')}>
    <strong>${m('trainingOnly')}</strong>
    <div class="training-controls"><label for="scenario">${m('trainingScenario')}</label>
      <select id="scenario">${scenarioOptions.map(value=>`<option value="${value}" ${value===scenario?'selected':''}>${esc(t('training_'+value))}</option>`).join('')}</select>
    </div>
    <ul class="training-path">
      <li><bdi>${office.laptop}</bdi> ${m('trainingLaptop')}</li>
      <li><bdi>${office.courses}</bdi> ${m('trainingCourses')}</li>
      <li><bdi>${office.programs}</bdi> ${m('trainingPrograms')}</li>
    </ul>
    <p role="status">${m('trainingTip_'+scenario)}</p>
    <details class="office-portal"><summary data-office-title></summary><div data-office-references></div></details>
    <div id="portal-state-image" aria-live="polite" hidden></div>
  </aside>`;
}
app.innerHTML = header() + trainingBanner() + (activeArchive ? explorer(activeArchive) : route === 'search' ? resultsPage() : route === 'file' ? filePage() : home()) + footer();
showStateImage(document.querySelector('#portal-state-image'),portalImages[scenario]);
document.querySelector('#scenario').addEventListener('change', event=>changeScenario(event.target.value));
setMessage(document.querySelector('#sync-time [data-i18n]'), 'trainingLocalCatalog');
setMessage(document.querySelector('.connection [data-i18n]'), 'localPreview');
wireSearchSuggestions();
wireSettings();
function renderOfficeReferences() {
  const language=document.documentElement.lang.startsWith("ar")?"ar":"en";
  document.querySelector("[data-office-title]").textContent=language==="ar"?"شوف أجهزة البوابة بالمكتب":"See the office devices";
  document.querySelector("[data-office-references]").innerHTML=officeReferences(["laptop","courses","programs"],language);
  const failed={courses:"courses",programs:"programs"}[scenario];
  document.querySelector(`[data-office-role="${failed}"]`)?.classList.add("office-fault");
}
renderOfficeReferences();
document.addEventListener('portal-preferences', () => {
  renderOfficeReferences();
  for (const option of document.querySelectorAll('#scenario option')) option.textContent=t('training_'+option.value);
});
if (activeArchive) void loadExplorer(activeArchive);
if (route === 'search') void loadResults();
if (route === 'file') void loadFile();
