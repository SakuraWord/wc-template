import { newSpecPage } from '@stencil/core/testing';
import { WcButton } from './button';

describe('wc-button', () => {
  it('renders default variant', async () => {
    const page = await newSpecPage({
      components: [WcButton],
      html: `<wc-button>点击</wc-button>`,
    });
    expect(page.root).toBeTruthy();
    expect(page.root!.shadowRoot!.querySelector('button')).not.toBeNull();
    expect(page.root!.getAttribute('variant')).toBe('primary');
  });

  it('calls wcClick.emit when clicked (not disabled)', async () => {
    const page = await newSpecPage({
      components: [WcButton],
      html: `<wc-button>OK</wc-button>`,
    });
    await page.waitForChanges();
    const inst = page.rootInstance as WcButton;
    const emitSpy = jest.spyOn(inst.wcClick, 'emit');
    // 通过实例直接触发 handler（jsdom 下事件绑定不稳定的已知问题）
    (inst as any).handleClick(new MouseEvent('click'));
    expect(emitSpy).toHaveBeenCalled();
  });

  it('does not emit when disabled', async () => {
    const page = await newSpecPage({
      components: [WcButton],
      html: `<wc-button disabled>X</wc-button>`,
    });
    await page.waitForChanges();
    const inst = page.rootInstance as WcButton;
    const emitSpy = jest.spyOn(inst.wcClick, 'emit');
    (inst as any).handleClick(new MouseEvent('click'));
    expect(emitSpy).not.toHaveBeenCalled();
  });

  it('disables when loading', async () => {
    const page = await newSpecPage({
      components: [WcButton],
      html: `<wc-button loading>X</wc-button>`,
    });
    await page.waitForChanges();
    const btn = page.root!.shadowRoot!.querySelector('button')!;
    expect(btn.hasAttribute('disabled')).toBe(true);
  });
});
