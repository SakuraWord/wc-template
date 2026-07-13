import { Component, Prop, Event, EventEmitter, h, Host } from '@stencil/core';
import { TableColumn, TableRow } from './types';

@Component({
  tag: 'wc-table',
  styleUrl: 'table.css',
  shadow: true,
})
export class WcTable {
  /** 列配置 */
  @Prop() columns: TableColumn[] = [];
  /** 数据 */
  @Prop() data: TableRow[] = [];
  /** 行 key 字段名 */
  @Prop() rowKey: string = 'id';
  /** 空数据文案 */
  @Prop() emptyText: string = '暂无数据';

  /** 行点击事件 */
  @Event() wcRowClick!: EventEmitter<TableRow>;
  /** 单元格点击事件 */
  @Event() wcCellClick!: EventEmitter<{ row: TableRow; column: TableColumn }>;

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

  render() {
    return (
      <Host>
        <table class="table">
          <thead>
            <tr>
              {this.columns.map((col) => (
                <th style={{ width: typeof col.width === 'number' ? `${col.width}px` : col.width }}>
                  {col.title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {this.data.length === 0 ? (
              <tr>
                <td class="empty" colSpan={this.columns.length}>{this.emptyText}</td>
              </tr>
            ) : (
              this.data.map((row, rIdx) => (
                <tr
                  key={row[this.rowKey] ?? rIdx}
                  onClick={() => this.handleRowClick(row)}
                >
                  {this.columns.map((col) => (
                    <td onClick={(e) => this.handleCellClick(row, col, e)}>
                      {this.renderCell(row, col, rIdx)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </Host>
    );
  }
}
