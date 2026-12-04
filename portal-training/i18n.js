import en from './locales/en.js?v=20261204-state-images';
import ar from './locales/ar.js?v=20261204-state-images';

const root = document.documentElement;
const resources = { en, ar };
const attributes = ['aria-label', 'placeholder', 'title'];
const formats = Object.fromEntries(Object.entries({ en: 'en', ar: 'ar-SY' }).map(([key, locale]) => [
  key, {
    number: new Intl.NumberFormat(locale),
    percent: new Intl.NumberFormat(locale, { style: 'percent' }),
    date: new Intl.DateTimeFormat(locale, {
      timeZone: 'Asia/Damascus', dateStyle: 'medium', timeStyle: 'short',
    }),
    plural: new Intl.PluralRules(locale),
    sizes: ['byte', 'kilobyte', 'megabyte', 'gigabyte', 'terabyte'].map(unit =>
      new Intl.NumberFormat(locale, { style: 'unit', unit, maximumFractionDigits: 1 })),
  },
]));

export const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);

function sizeText(value, sizes) {
  if (value == null || !Number.isFinite(value)) return '—';
  let size = value;
  let index = 0;
  while (size >= 1024 && index < sizes.length - 1) {
    size /= 1024;
    index++;
  }
  return sizes[index].format(size);
}

export function t(key, args = {}) {
  const language = root.lang === 'ar' ? 'ar' : 'en';
  const format = formats[language];
  const value = resources[language][key];
  const template = typeof value === 'object' ? value[format.plural.select(args.count)] ?? value.other : value;
  if (typeof template !== 'string') return key;
  return template.replace(/\{(\w+),(\w+)\}/g, (_, name, kind) => {
    const input = args[name];
    if (kind === 'size') return sizeText(input, format.sizes);
    if (kind === 'date') return input ? format.date.format(new Date(input)) : '—';
    return format[kind].format(input);
  });
}

export function message(key, args) {
  const data = args ? ` data-i18n-args="${esc(JSON.stringify(args))}"` : '';
  return `<span data-i18n="${esc(key)}"${data}>${esc(t(key, args))}</span>`;
}

export function attribute(name, key) {
  return `${name}="${esc(t(key))}" data-i18n-${name}="${esc(key)}"`;
}

export function setMessage(element, key, args) {
  element.dataset.i18n = key;
  if (args) element.dataset.i18nArgs = JSON.stringify(args);
  else delete element.dataset.i18nArgs;
  const text = t(key, args);
  if (element.textContent !== text) element.textContent = text;
}

export function setPlainText(element, text) {
  delete element.dataset.i18n;
  delete element.dataset.i18nArgs;
  element.textContent = text;
}

export function setAttributeMessage(element, name, key) {
  element.setAttribute(`data-i18n-${name}`, key);
  element.setAttribute(name, t(key));
}

export function localizePage() {
  for (const element of document.querySelectorAll('[data-i18n]')) {
    setMessage(element, element.dataset.i18n,
      element.dataset.i18nArgs ? JSON.parse(element.dataset.i18nArgs) : undefined);
  }
  for (const name of attributes) {
    for (const element of document.querySelectorAll(`[data-i18n-${name}]`)) {
      element.setAttribute(name, t(element.getAttribute(`data-i18n-${name}`)));
    }
  }
}

export function errorKey(error) {
  const key = `error.${error?.code || error}`;
  return Object.hasOwn(en, key) ? key : 'error.generic';
}
