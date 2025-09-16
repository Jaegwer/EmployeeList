import { expect, waitUntil } from '@open-wc/testing';
import { getLocale } from '../src/i18n/setup-localize.js';
import { sourceLocale, targetLocales } from '../src/generated/locale-codes.js';

describe('i18n/setup-localize', () => {
  const valid = new Set([sourceLocale, ...targetLocales]);

  afterEach(async () => {
    document.documentElement.setAttribute('lang', 'en');
    await waitUntil(() => getLocale() === 'en', 'locale did not reset to en', {
      timeout: 2000,
    });
  });

  it('exposes setLocale on window', () => {
    expect(window._setLocale).to.be.a('function');
  });

  it('initializes to a known locale', () => {
    expect(valid.has(getLocale())).to.equal(true);
  });

  it('reacts to <html lang="..."> changes (MutationObserver)', async () => {
    const start = getLocale();
    const next = start === 'tr' ? 'en' : 'tr';

    document.documentElement.setAttribute('lang', next);
    await waitUntil(() => getLocale() === next, 'locale did not switch', {
      timeout: 2000,
    });

    expect(getLocale()).to.equal(next);
  });

  it('normalizes tr-TR style values to "tr"', async () => {
    document.documentElement.setAttribute('lang', 'tr-TR');
    await waitUntil(() => getLocale() === 'tr', 'locale did not become tr', {
      timeout: 2000,
    });
    expect(getLocale()).to.equal('tr');
  });

  it('falls back to "en" when lang is missing/other', async () => {
    document.documentElement.removeAttribute('lang');
    await waitUntil(() => getLocale() === 'en', 'locale did not become en', {
      timeout: 2000,
    });
    expect(getLocale()).to.equal('en');
  });
});
