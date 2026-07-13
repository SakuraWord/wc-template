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
