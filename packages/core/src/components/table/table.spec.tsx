import { newSpecPage } from '@stencil/core/testing';
import { WcTable } from './table';

const columns = [
  { field: 'name', title: '姓名' },
  { field: 'age', title: '年龄' },
];
const rows = [
  { id: 1, name: '张三', age: 20 },
  { id: 2, name: '李四', age: 22 },
];

describe('wc-table', () => {
  it('renders header and rows', async () => {
    const page = await newSpecPage({
      components: [WcTable],
      html: `<wc-table></wc-table>`,
    });
    page.root!.columns = columns;
    page.root!.data = rows;
    await page.waitForChanges();
    const ths = page.root!.shadowRoot!.querySelectorAll('th');
    expect(ths.length).toBe(2);
    expect(ths[0].textContent).toBe('姓名');
    const tds = page.root!.shadowRoot!.querySelectorAll('tbody td');
    expect(tds.length).toBe(4);
    expect(tds[0].textContent).toBe('张三');
  });

  it('calls wcRowClick.emit on row click', async () => {
    const page = await newSpecPage({
      components: [WcTable],
      html: `<wc-table></wc-table>`,
    });
    page.root!.columns = columns;
    page.root!.data = rows;
    await page.waitForChanges();
    const inst = page.rootInstance as WcTable;
    const emitSpy = jest.spyOn(inst.wcRowClick, 'emit');
    const tr = page.root!.shadowRoot!.querySelector('tbody tr')!;
    tr.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true }));
    await page.waitForChanges();
    expect(emitSpy).toHaveBeenCalledWith(rows[0]);
  });

  it('skips rendering hidden columns', async () => {
    const page = await newSpecPage({
      components: [WcTable],
      html: `<wc-table></wc-table>`,
    });
    page.root!.columns = [
      { field: 'name', title: '姓名' },
      { field: 'age', title: '年龄', hidden: true },
      { field: 'email', title: '邮箱' },
    ];
    page.root!.data = rows;
    await page.waitForChanges();
    const ths = page.root!.shadowRoot!.querySelectorAll('th');
    expect(ths.length).toBe(2);
    expect(ths[0].textContent).toBe('姓名');
    expect(ths[1].textContent).toBe('邮箱');
  });

  it('emits wcColumnToggle when column visibility changes', async () => {
    const page = await newSpecPage({
      components: [WcTable],
      html: `<wc-table></wc-table>`,
    });
    page.root!.columns = columns;
    page.root!.data = rows;
    await page.waitForChanges();
    const inst = page.rootInstance as WcTable;
    const emitSpy = jest.spyOn(inst.wcColumnToggle, 'emit');

    // 点击齿轮按钮打开列配置面板
    const btn = page.root!.shadowRoot!.querySelector('.col-config-btn') as HTMLButtonElement;
    btn.click();
    await page.waitForChanges();

    const checkbox = page.root!.shadowRoot!.querySelector('.col-config-item input[type="checkbox"]') as HTMLInputElement;
    checkbox.checked = !checkbox.checked;
    checkbox.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
    await page.waitForChanges();

    expect(emitSpy).toHaveBeenCalled();
  });

  it('shows empty text when no data', async () => {
    const page = await newSpecPage({
      components: [WcTable],
      html: `<wc-table empty-text="无数据"></wc-table>`,
    });
    page.root!.columns = columns;
    page.root!.data = [];
    await page.waitForChanges();
    const empty = page.root!.shadowRoot!.querySelector('.empty')!;
    expect(empty.textContent).toBe('无数据');
  });
});
