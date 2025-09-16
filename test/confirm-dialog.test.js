import { fixture, html, expect } from '@open-wc/testing';
import '../src/components/dialog.js';

describe('<confirm-dialog>', () => {
  it('opens with show() and resolves true on confirm', async () => {
    const el = await fixture(html`<confirm-dialog></confirm-dialog>`);
    const resultP = el.show({
      title: 'Are you sure?', message: 'demo', confirmText: 'OK'
    });
    await el.updateComplete;
    expect(el.open).to.be.true;

    el.shadowRoot.querySelector('[data-confirm]').click();

    const result = await resultP;
    expect(result).to.equal(true);
    expect(el.open).to.be.false;
  });

  it('resolves false when cancelled', async () => {
    const el = await fixture(html`<confirm-dialog></confirm-dialog>`);
    const resultP = el.show({ title: 't', message: 'm' });
    await el.updateComplete;

    el.shadowRoot.querySelector('.ghost').click();

    const result = await resultP;
    expect(result).to.equal(false);
  });
    it('applies confirmText and cancelText if provided', async () => {
    const el = await fixture(html`<confirm-dialog></confirm-dialog>`);
    const p = el.show({ title: 't', message: 'm', confirmText: 'Proceed', cancelText: 'Back' });
    await el.updateComplete;

    const confirmBtn = el.shadowRoot.querySelector('[data-confirm]');
    const cancelBtn = el.shadowRoot.querySelector('.ghost');
    expect(confirmBtn.textContent.trim()).to.equal('Proceed');
    expect(cancelBtn.textContent.trim()).to.equal('Back');

    cancelBtn.click();
    const res = await p;
    expect(res).to.equal(false);
  });
});
