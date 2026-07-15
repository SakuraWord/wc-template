import { Component, Prop, Event, EventEmitter, h, Host, State, Element } from '@stencil/core';
import { TableColumn, TableRow } from './types';

@Component({
  tag: 'wc-table',
  styleUrl: 'table.css',
  shadow: true,
})
export class WcTable {
  @Element() el!: HTMLElement;

  /** 列配置 */
  @Prop({ mutable: true }) columns: TableColumn[] = [];
  /** 数据 */
  @Prop({ mutable: true }) data: TableRow[] = [];
  /** 行 key 字段名 */
  @Prop() rowKey: string = 'id';
  /** 空数据文案 */
  @Prop() emptyText: string = '暂无数据';

  /** 行点击事件 */
  @Event() wcRowClick!: EventEmitter<TableRow>;
  /** 单元格点击事件 */
  @Event() wcCellClick!: EventEmitter<{ row: TableRow; column: TableColumn }>;
  /** 列可见性切换事件 */
  @Event() wcColumnToggle!: EventEmitter<{ field: string; hidden: boolean }>;

  @State() private configOpen = false;

  private get columnsArr(): TableColumn[] {
    return this.sanitizeArray<TableColumn>(this.columns);
  }

  private get dataArr(): TableRow[] {
    return this.sanitizeArray<TableRow>(this.data);
  }

  private sanitizeArray<T>(v: T[] | string | unknown): T[] {
    if (Array.isArray(v)) return v;
    if (typeof v === 'string' && v.length > 0) {
      try { return JSON.parse(v); } catch {}
    }
    return [];
  }

  private get visibleColumns(): TableColumn[] {
    return this.columnsArr.filter((c) => !c.hidden);
  }

  private renderCell = (row: TableRow, col: TableColumn, rowIndex: number) => {
    if (col.render) return col.render(row, rowIndex);
    return row[col.field] ?? '';
  };

  private handleRowClick = (row: TableRow) => {
    this.wcRowClick.emit(row);
  };

  private handleCellClick = (row: TableRow, col: TableColumn, e: Event) => {
    e.stopPropagation();
    this.wcCellClick.emit({ row, column: col });
  };

  private toggleConfig = () => {
    this.configOpen = !this.configOpen;
  };

  private closeConfig = () => {
    this.configOpen = false;
  };

  private handleColumnToggle = (col: TableColumn) => {
    this.wcColumnToggle.emit({ field: col.field, hidden: !col.hidden });
  };

  componentWillLoad() {
    // Vue3 dev mode may pass complex props as HTML attributes (serialized to strings).
    // Try to read them from the DOM element's JS properties set by the framework wrapper.
    this.normalizeProp('columns');
    this.normalizeProp('data');
  }

  private normalizeProp(prop: string) {
    try {
      const val = (this.el as any)[prop];
      if (val !== undefined && val !== null && !Array.isArray(val)) {
        if (typeof val === 'string') {
          try { (this as any)[prop] = JSON.parse(val); } catch {}
        }
      }
    } catch {}
  }

  render() {
    const cols = this.columnsArr;
    const rows = this.dataArr;
    const visibleCols = this.visibleColumns;
    return (
      <Host>
        <div class="table-wrapper">
          <div class="table-toolbar">
            <div class="col-config-wrap">
              <button class="col-config-btn" onClick={this.toggleConfig} title="列设置">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                  <path d="M19.14 12.94a8.004 8.004 0 01-.16 1.17l-2.55 1.5a1.5 1.5 0 00-.59.73l-.34.85c.28.48.5.99.66 1.52l2.82.78c.43.72.75 1.5.94 2.32l-1.6 1.6a8.074 8.074 0 01-2.36.92l-.8-2.82a1.5 1.5 0 00-.86-.77l-.86-.34c-.5.28-1.03.49-1.58.62l-1.5 2.56A7.988 7.988 0 019.54 24l-1.6-1.6a8.074 8.074 0 01.92-2.36l-2.82-.8a1.5 1.5 0 00-.77-.86l-.86.34c.14.55.35 1.09.62 1.58l-2.56 1.5c-.46-.54-.85-1.14-1.15-1.78l1.5-2.55a1.5 1.5 0 00-.73-.59l-.85-.34c-.52.18-1.05.3-1.59.34L0 14.08c0-.86.14-1.69.39-2.47l2.55-1.5a1.5 1.5 0 00.59-.73l.34-.85c-.28-.48-.5-.99-.66-1.52l-2.82-.78C.82 5.5 1.09 4.72 1.46 4l1.6-1.6a8.074 8.074 0 012.36-.92l.8 2.82a1.5 1.5 0 00.86.77l.86.34c.5-.28 1.03-.49 1.58-.62l1.5-2.56C11.86.48 12.92.48 14 .48l1.6 1.6a8.074 8.074 0 01-.92 2.36l2.82.8a1.5 1.5 0 00.77.86l.86-.34c-.14-.55-.35-1.09-.62-1.58l2.56-1.5c.46.54.85 1.14 1.15 1.78l-1.5 2.55a1.5 1.5 0 00.73.59l.85.34c.52-.18 1.05-.3 1.59-.34L24 9.92c0 .86-.14 1.69-.39 2.47l-2.55 1.5a1.5 1.5 0 00-.59.73l-.34.85zM12 15a3 3 0 110-6 3 3 0 010 6z" />
                </svg>
              </button>
              {this.configOpen && (
                <div class="col-config-panel">
                  {cols.map((col) => (
                    <label class="col-config-item" key={col.field}>
                      <input
                        type="checkbox"
                        checked={!col.hidden}
                        onChange={() => this.handleColumnToggle(col)}
                      />
                      <span>{col.title}</span>
                    </label>
                  ))}
                </div>
              )}
              {this.configOpen && <div class="col-config-mask" onClick={this.closeConfig} />}
            </div>
          </div>
          <table class="table">
            <thead>
              <tr>
                {visibleCols.map((col) => (
                  <th style={{ width: typeof col.width === 'number' ? `${col.width}px` : col.width }}>
                    {col.title}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td class="empty" colSpan={visibleCols.length || 1}>{this.emptyText}</td>
                </tr>
              ) : (
                rows.map((row, rIdx) => (
                  <tr
                    key={row[this.rowKey] ?? rIdx}
                    onClick={() => this.handleRowClick(row)}
                  >
                    {visibleCols.map((col) => (
                      <td onClick={(e) => this.handleCellClick(row, col, e)}>
                        {this.renderCell(row, col, rIdx)}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Host>
    );
  }
}
