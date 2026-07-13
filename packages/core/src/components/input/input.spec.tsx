import { newSpecPage } from '@stencil/core/testing';
import { WcInput } from './input';

describe('wc-input', () => {
  it('renders with value', async () => {
    const page = await newSpecPage({
      components: [WcInput],
      html: `<wc-input value="hello"></wc-input>`,
    });
    await page.waitForChanges();
    expect(page.root!.shadowRoot!.querySelector('input')!.value).toBe('hello');
  });

  it('calls wcInput.emit on typing', async () => {
    const page = await newSpecPage({
      components: [WcInput],
      html: `<wc-input></wc-input>`,
    });
    await page.waitForChanges();
    const inst = page.rootInstance as WcInput;
    const emitSpy = jest.spyOn(inst.wcInput, 'emit');
    const input = page.root!.shadowRoot!.querySelector('input')!;
    input.value = 'abc';
    // 模拟 input 事件触发 handler
    (inst as any).handleInput({ target: input } as any);
    expect(emitSpy).toHaveBeenCalledWith('abc');
  });

  it('supports placeholder and disabled', async () => {
    const page = await newSpecPage({
      components: [WcInput],
      html: `<wc-input placeholder="p" disabled></wc-input>`,
    });
    await page.waitForChanges();
    const input = page.root!.shadowRoot!.querySelector('input')!;
    expect(input.placeholder).toBe('p');
    expect(input.hasAttribute('disabled')).toBe(true);
  });
});
