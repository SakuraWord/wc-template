export interface TableColumn {
  /** 字段名 */
  field: string;
  /** 表头标题 */
  title: string;
  /** 自定义宽度 */
  width?: number | string;
  /** 自定义渲染（返回字符串） */
  render?: (row: any, index: number) => string;
  /** 是否隐藏该列 */
  hidden?: boolean;
}

export interface TableRow {
  [key: string]: any;
  /** 行唯一标识 */
  id?: string | number;
}
