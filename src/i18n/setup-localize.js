import { configureLocalization } from '@lit/localize';
import { sourceLocale, targetLocales } from '../generated/locale-codes.js';

export const { getLocale, setLocale } = configureLocalization({
  sourceLocale,
  targetLocales,
  loadLocale: (locale) => import(`../generated/locales/${locale}.js`),
});

const fromHtml = () =>
  (document.documentElement.getAttribute('lang') || '')
    .toLowerCase()
    .startsWith('tr') ? 'tr' : 'en';

setLocale(fromHtml());

new MutationObserver(() => setLocale(fromHtml()))
  .observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

window._setLocale = setLocale;
