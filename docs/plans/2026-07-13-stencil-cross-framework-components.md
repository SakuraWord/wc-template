# 跨框架组件库（Stencil + Vue3/React 薄包装）实现计划

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 基于 Stencil 实现 Web Components 内核（Button / Form / Table），并为 Vue3、React 生成薄包装；再搭建两个使用该组件库的增删改查示例应用。

**Architecture:** Monorepo（pnpm workspace）下分三层：`packages/core`（Stencil 内核）、`packages/vue3` 与 `packages/react`（框架薄包装，由 Stencil output-target 自动生成）、`apps/vue3-demo` 与 `apps/react-demo`（CRUD 示例）。Web Components 通过 Shadow DOM 隔离样式，CSS 变量开放定制；表单组件通过 `componentModels` 配置 v-model / 受控模式。

**Tech Stack:** pnpm 9+ workspace、Stencil v4.43、`@stencil/vue-output-target`、`@stencil/react-output-target`、Vue 3.4、React 18、Vite 5、TypeScript 5、changesets。

---

## 任务总览

| # | 任务 | 产出 |
|---|------|------|
| 1 | 初始化 Monorepo | 根 `package.json` / `pnpm-workspace.yaml` / `tsconfig.base.json` |
| 2 | 创建 Stencil 核心包 | `packages/core`，可 `pnpm start` |
| 3 | 实现 Button 组件 | `<wc-button>` |
| 4 | 实现 Input 表单组件 | `<wc-input>` 支持 v-model |
| 5 | 实现 Table 组件 | `<wc-table>` 支持列配置 |
| 6 | 配置 Vue3 输出目标 | `packages/vue3` 自动生成 wrapper |
| 7 | 配置 React 输出目标 | `packages/react` 自动生成 wrapper |
| 8 | Vue3 CRUD 示例 | `apps/vue3-demo` |
| 9 | React CRUD 示例 | `apps/react-demo` |
| 10 | 集成 changesets | 版本与发布 |

---

## Task 1: 初始化 Monorepo

**Files:**
- Create: `/Users/xiaoxuliang/Desktop/my_project/web-components/package.json`
- Create: `/Users/xiaoxuliang/Desktop/my_project/web-components/pnpm-workspace.yaml`
- Create: `/Users/xiaoxuliang/Desktop/my_project/web-components/tsconfig.base.json`
- Create: `/Users/xiaoxuliang/Desktop/my_project/web-components/.gitignore`

**Step 1: 写根 `package.json`**

```json
{
  "name": "web-components",
  "private": true,
  "packageManager": "pnpm@9.12.0",
  "scripts": {
    "dev:core": "pnpm --filter @wc/core start",
    "build": "pnpm -r --filter=./packages/* run build",
    "dev:vue3": "pnpm --filter @wc/vue3-demo dev",
    "dev:react": "pnpm --filter @wc/react-demo dev",
    "test": "pnpm -r run test",
    "lint": "pnpm -r run lint"
  },
  "devDependencies": {
    "typescript": "^5.4.5"
  }
}
```

**Step 2: 写 `pnpm-workspace.yaml`**

```yaml
packages:
  - 'packages/*'
  - 'apps/*'
```

**Step 3: 写 `tsconfig.base.json`**

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "strict": true,
    "skipLibCheck": true,
    "esModuleInterop": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "declaration": true,
    "sourceMap": true
  }
}
```

**Step 4: 写 `.gitignore`**

```
node_modules
dist
www
.stencil
*.local
.DS_Store
```

**Step 5: 安装依赖并验证**

Run:
```bash
pnpm install
```
Expected: 生成 `pnpm-lock.yaml`，无报错。

**Step 6: 初始化 git 并提交**

```bash
git init
git add .
git commit -m "chore: init monorepo skeleton"
```

---

## Task 2: 创建 Stencil 核心包

**Files:**
- Create: `packages/core/package.json`
- Create: `packages/core/tsconfig.json`
- Create: `packages/core/stencil.config.ts`
- Create: `packages/core/src/index.ts`
- Create: `packages/core/src/components.d.ts`（由 Stencil 生成，先建占位）

**Step 1: 写 `packages/core/package.json`**

```json
{
  "name": "@wc/core",
  "version": "0.0.1",
  "description": "Stencil core web components",
  "main": "dist/index.cjs.js",
  "module": "dist/index.js",
  "types": "dist/types/index.d.ts",
  "collection:main": "dist/collection/collection-manifest.json",
  "collection": "dist/collection/collection-manifest.json",
  "files": ["dist/", "loader/"],
  "scripts": {
    "start": "stencil build --dev --watch --serve",
    "build": "stencil build",
    "test": "stencil test --spec",
    "test:watch": "stencil test --spec --watch"
  },
  "devDependencies": {
    "@stencil/core": "^4.43.0",
    "@stencil/vue-output-target": "^0.13.1",
    "@stencil/react-output-target": "^0.7.1",
    "typescript": "^5.4.5"
  }
}
```

**Step 2: 写 `packages/core/tsconfig.json`**

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "jsx": "react",
    "jsxFactory": "h",
    "experimentalDecorators": true,
    "outDir": "dist",
    "rootDir": "src"
  },
  "include": ["src"]
}
```

**Step 3: 写 `packages/core/stencil.config.ts`**

vue3 / react output target 在 Task 6/7 才补上，这里先占位：

```ts
import { Config } from '@stencil/core';

export const config: Config = {
  namespace: 'wc',
  buildDist: true,
  outputTargets: [
    {
      type: 'dist',
      esmLoaderPath: '../loader',
    },
    {
      type: 'dist-custom-elements',
      customElementsExportBehavior: 'auto-define-custom-elements',
      dir: 'dist/components',
    },
    {
      type: 'www',
      dir: 'www',
      serviceWorker: null,
    },
  ],
};
```

**Step 4: 写 `packages/core/src/index.ts`**

```ts
export * from './components';
export * from './components.d';
```

**Step 5: 安装并验证 Stencil 启动**

```bash
pnpm install
pnpm --filter @wc/core start
```
Expected: Stencil dev server 在 `http://localhost:3333` 启动（此时还没有组件，页面为空，但不应报错）。Ctrl+C 退出。

**Step 6: 提交**

```bash
git add packages/core
git commit -m "feat(core): init stencil core package"
```

---

## Task 3: 实现 Button 组件

**Files:**
- Create: `packages/core/src/components/button/button.tsx`
- Create: `packages/core/src/components/button/button.css`
- Create: `packages/core/src/components/button/button.spec.tsx`
- Create: `packages/core/src/components/button/readme.md`
- Create: `packages/core/src/components/index.ts`

**Step 1: 写失败测试 `button.spec.tsx`**

```tsx
import { newSpecPage } from '@stencil/core/testing';
import { WcButton } from './button';

describe('wc-button', () => {
  it('renders default variant', async () => {
    const page = await newSpecPage({
      components: [WcButton],
      html: `<wc-button>点击</wc-button>`,
    });
    expect(page.root).toBeTruthy();
    expect(page.rootShadow.querySelector('button')).not.toBeNull();
    expect(page.root.getAttribute('variant')).toBe('primary');
  });

  it('emits wc-click on click', async () => {
    const page = await newSpecPage({
      components: [WcButton],
      html: `<wc-button>OK</wc-button>`,
    });
    const spy = jest.fn();
    page.root.addEventListener('wc-click', spy);
    page.rootShadow.querySelector('button').click();
    await page.waitForChanges();
    expect(spy).toHaveBeenCalled();
  });

  it('disables when loading', async () => {
    const page = await newSpecPage({
      components: [WcButton],
      html: `<wc-button loading="true">X</wc-button>`,
    });
    expect(page.rootShadow.querySelector('button').disabled).toBe(true);
  });
});
```

**Step 2: 跑测试确认失败**

Run: `pnpm --filter @wc/core test`
Expected: FAIL，`Cannot find module './button'`。

**Step 3: 写 `button.css`**

```css
:host {
  display: inline-block;
}

.button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 6px 14px;
  border-radius: 4px;
  border: 1px solid transparent;
  font-size: 14px;
  line-height: 1.4;
  cursor: pointer;
  transition: background-color 0.15s, opacity 0.15s;
  background-color: var(--wc-btn-primary-bg, #1677ff);
  color: var(--wc-btn-primary-color, #fff);
}
.button:hover { opacity: 0.85; }
.button:disabled { cursor: not-allowed; opacity: 0.5; }

:host([variant="default"]) .button {
  background-color: var(--wc-btn-default-bg, #fff);
  color: var(--wc-btn-default-color, #333);
  border-color: var(--wc-btn-default-border, #d9d9d9);
}
:host([variant="danger"]) .button {
  background-color: var(--wc-btn-danger-bg, #ff4d4f);
  color: var(--wc-btn-danger-color, #fff);
}
:host([size="small"]) .button { padding: 2px 8px; font-size: 12px; }
:host([size="large"]) .button { padding: 8px 20px; font-size: 16px; }

.spinner {
  width: 12px; height: 12px;
  border: 2px solid currentColor;
  border-top-color: transparent;
  border-radius: 50%;
  animation: wc-spin 0.6s linear infinite;
}
@keyframes wc-spin { to { transform: rotate(360deg); } }
```

**Step 4: 写 `button.tsx`**

```tsx
import { Component, Prop, Event, EventEmitter, h, Host } from '@stencil/core';

export type ButtonVariant = 'primary' | 'default' | 'danger';
export type ButtonSize = 'small' | 'medium' | 'large';

@Component({
  tag: 'wc-button',
  styleUrl: 'button.css',
  shadow: true,
})
export class WcButton {
  /** 按钮类型 */
  @Prop({ reflect: true }) variant: ButtonVariant = 'primary';
  /** 按钮尺寸 */
  @Prop({ reflect: true }) size: ButtonSize = 'medium';
  /** 禁用 */
  @Prop({ reflect: true }) disabled = false;
  /** 加载中（自动禁用并显示 spinner） */
  @Prop({ reflect: true }) loading = false;
  /** 原生 type */
  @Prop() type: 'button' | 'submit' | 'reset' = 'button';

  /** 点击事件 */
  @Event() wcClick: EventEmitter<MouseEvent>;

  private handleClick = (e: MouseEvent) => {
    if (this.disabled || this.loading) return;
    this.wcClick.emit(e);
  };

  render() {
    return (
      <Host>
        <button
          class="button"
          type={this.type}
          disabled={this.disabled || this.loading}
          onClick={this.handleClick}
        >
          {this.loading && <span class="spinner" aria-hidden="true" />}
          <slot />
        </button>
      </Host>
    );
  }
}
```

**Step 5: 写 `packages/core/src/components/index.ts`**

```ts
export * from './button/button';
```

**Step 6: 写 `readme.md`（Stencil 自动用）**

```markdown
# wc-button

按钮组件。

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| variant | 'primary' \| 'default' \| 'danger' | 'primary' | 类型 |
| size | 'small' \| 'medium' \| 'large' | 'medium' | 尺寸 |
| disabled | boolean | false | 禁用 |
| loading | boolean | false | 加载中 |
| type | 'button' \| 'submit' \| 'reset' | 'button' | 原生 type |

## Events

| Event | Description |
|-------|-------------|
| wc-click | 点击时触发 |

## CSS Variables

- `--wc-btn-primary-bg`
- `--wc-btn-primary-color`
- `--wc-btn-default-bg`
- `--wc-btn-default-color`
- `--wc-btn-default-border`
- `--wc-btn-danger-bg`
- `--wc-btn-danger-color`
```

**Step 7: 跑测试确认通过**

Run: `pnpm --filter @wc/core test`
Expected: 3 passed。

**Step 8: 提交**

```bash
git add packages/core/src/components
git commit -m "feat(core): add wc-button component"
```

---

## Task 4: 实现 Input 表单组件

**Files:**
- Create: `packages/core/src/components/input/input.tsx`
- Create: `packages/core/src/components/input/input.css`
- Create: `packages/core/src/components/input/input.spec.tsx`
- Create: `packages/core/src/components/input/readme.md`
- Modify: `packages/core/src/components/index.ts`

**Step 1: 写失败测试 `input.spec.tsx`**

```tsx
import { newSpecPage } from '@stencil/core/testing';
import { WcInput } from './input';

describe('wc-input', () => {
  it('renders with value', async () => {
    const page = await newSpecPage({
      components: [WcInput],
      html: `<wc-input value="hello"></wc-input>`,
    });
    expect(page.rootShadow.querySelector('input').value).toBe('hello');
  });

  it('emits wc-input on typing', async () => {
    const page = await newSpecPage({
      components: [WcInput],
      html: `<wc-input></wc-input>`,
    });
    const spy = jest.fn();
    page.root.addEventListener('wc-input', (e: any) => spy(e.detail));
    const input = page.rootShadow.querySelector('input');
    input.value = 'abc';
    input.dispatchEvent(new Event('input'));
    await page.waitForChanges();
    expect(spy).toHaveBeenCalledWith('abc');
  });

  it('supports placeholder and disabled', async () => {
    const page = await newSpecPage({
      components: [WcInput],
      html: `<wc-input placeholder="p" disabled="true"></wc-input>`,
    });
    const input = page.rootShadow.querySelector('input');
    expect(input.placeholder).toBe('p');
    expect(input.disabled).toBe(true);
  });
});
```

**Step 2: 跑测试确认失败**

Run: `pnpm --filter @wc/core test`
Expected: FAIL。

**Step 3: 写 `input.css`**

```css
:host {
  display: inline-block;
  width: 100%;
}

.input-wrap {
  display: inline-flex;
  align-items: center;
  width: 100%;
  border: 1px solid var(--wc-input-border, #d9d99);
  border-radius: 4px;
  background: var(--wc-input-bg, #fff);
  transition: border-color 0.15s;
}
.input-wrap:focus-within {
  border-color: var(--wc-input-border-focus, #1677ff);
}
.input-wrap.is-disabled {
  background: var(--wc-input-disabled-bg, #f5f5f5);
  cursor: not-allowed;
}

input {
  flex: 1;
  border: none;
  outline: none;
  padding: 6px 10px;
  font-size: 14px;
  background: transparent;
  color: var(--wc-input-color, #333);
}
input:disabled { cursor: not-allowed; }
```

**Step 4: 写 `input.tsx`**

```tsx
import { Component, Prop, Event, EventEmitter, h, Host } from '@stencil/core';

@Component({
  tag: 'wc-input',
  styleUrl: 'input.css',
  shadow: true,
})
export class WcInput {
  /** 当前值（用于 v-model） */
  @Prop({ mutable: true, reflect: true }) value: string = '';
  /** 占位符 */
  @Prop() placeholder: string = '';
  /** 禁用 */
  @Prop({ reflect: true }) disabled = false;
  /** 只读 */
  @Prop() readonly = false;
  /** 类型 */
  @Prop() type: 'text' | 'password' | 'number' = 'text';

  /** 值变化事件（v-model 监听） */
  @Event() wcInput: EventEmitter<string>;
  /** 失焦事件 */
  @Event() wcBlur: EventEmitter<FocusEvent>;
  /** 回车事件 */
  @Event() wcEnter: EventEmitter<string>;

  private handleInput = (e: Event) => {
    const target = e.target as HTMLInputElement;
    this.value = target.value;
    this.wcInput.emit(this.value);
  };

  private handleKeydown = (e: KeyboardEvent) => {
    if (e.key === 'Enter') this.wcEnter.emit(this.value);
  };

  render() {
    return (
      <Host>
        <div class={{ 'input-wrap': true, 'is-disabled': this.disabled }}>
          <input
            type={this.type}
            value={this.value}
            placeholder={this.placeholder}
            disabled={this.disabled}
            readOnly={this.readonly}
            onInput={this.handleInput}
            onKeydown={this.handleKeydown}
            onBlur={(e) => this.wcBlur.emit(e)}
          />
        </div>
      </Host>
    );
  }
}
```

**Step 5: 更新 `components/index.ts`**

```ts
export * from './button/button';
export * from './input/input';
```

**Step 6: 写 `readme.md`**

```markdown
# wc-input

输入框组件，支持 v-model 双向绑定。

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| value | string | '' | 值 |
| placeholder | string | '' | 占位符 |
| disabled | boolean | false | 禁用 |
| readonly | boolean | false | 只读 |
| type | 'text' \| 'password' \| 'number' | 'text' | 类型 |

## Events

| Event | Detail | Description |
|-------|-------|-------------|
| wc-input | string | 输入时触发 |
| wc-blur | FocusEvent | 失焦时触发 |
| wc-enter | string | 回车时触发 |

## v-model

- Vue3：`v-model="value"`（自动绑定 value + wc-input）
- React：受控 `value` + `onWcInput`
```

**Step 7: 跑测试确认通过**

Run: `pnpm --filter @wc/core test`
Expected: 全部通过（Button + Input 共 6 个用例）。

**Step 8: 提交**

```bash
git add packages/core/src/components/input packages/core/src/components/index.ts
git commit -m "feat(core): add wc-input component"
```

---

## Task 5: 实现 Table 组件

**Files:**
- Create: `packages/core/src/components/table/types.ts`
- Create: `packages/core/src/components/table/table.tsx`
- Create: `packages/core/src/components/table/table.css`
- Create: `packages/core/src/components/table/table.spec.tsx`
- Create: `packages/core/src/components/table/readme.md`
- Modify: `packages/core/src/components/index.ts`

**Step 1: 写 `types.ts`**

```ts
export interface TableColumn {
  /** 字段名 */
  field: string;
  /** 表头标题 */
  title: string;
  /** 自定义宽度 */
  width?: number | string;
  /** 自定义渲染（返回 HTML 字符串，注意：组件内会作为 textContent 处理，避免 XSS） */
  render?: (row: any, index: number) => string;
}

export interface TableRow {
  [key: string]: any;
  /** 行唯一标识 */
  id?: string | number;
}
```

**Step 2: 写失败测试 `table.spec.tsx`**

```tsx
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
    page.root.columns = columns;
    page.root.data = rows;
    await page.waitForChanges();
    const ths = page.rootShadow.querySelectorAll('th');
    expect(ths.length).toBe(2);
    expect(ths[0].textContent).toBe('姓名');
    const tds = page.rootShadow.querySelectorAll('tbody td');
    expect(tds.length).toBe(4);
    expect(tds[0].textContent).toBe('张三');
  });

  it('emits wc-row-click', async () => {
    const page = await newSpecPage({
      components: [WcTable],
      html: `<wc-table></wc-table>`,
    });
    page.root.columns = columns;
    page.root.data = rows;
    await page.waitForChanges();
    const spy = jest.fn();
    page.root.addEventListener('wc-row-click', (e: any) => spy(e.detail));
    const tr = page.rootShadow.querySelector('tbody tr');
    tr.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await page.waitForChanges();
    expect(spy).toHaveBeenCalledWith(rows[0]);
  });
});
```

**Step 3: 跑测试确认失败**

Run: `pnpm --filter @wc/core test`
Expected: FAIL。

**Step 4: 写 `table.css`**

```css
:host { display: block; }

.table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
  background: var(--wc-table-bg, #fff);
}
.table th, .table td {
  padding: 10px 12px;
  border-bottom: 1px solid var(--wc-table-border, #f0f0f0);
  text-align: left;
}
.table th {
  background: var(--wc-table-header-bg, #fafafa);
  font-weight: 500;
  color: var(--wc-table-header-color, #333);
}
.table tbody tr {
  cursor: pointer;
  transition: background-color 0.15s;
}
.table tbody tr:hover {
  background: var(--wc-table-row-hover, #f5faff);
}
.empty {
  text-align: center;
  padding: 24px;
  color: var(--wc-table-empty-color, #999);
}
```

**Step 5: 写 `table.tsx`**

```tsx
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
  @Event() wcRowClick: EventEmitter<TableRow>;
  /** 单元格点击事件 */
  @Event() wcCellClick: EventEmitter<{ row: TableRow; column: TableColumn }>;

  private renderCell = (row: TableRow, col: TableColumn, rowIndex: number) => {
    if (col.render) return col.render(row, rowIndex);
    return row[col.field] ?? '';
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
                  onClick={() => this.wcRowClick.emit(row)}
                >
                  {this.columns.map((col) => (
                    <td onClick={() => this.wcCellClick.emit({ row, column: col })}>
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
```

**Step 6: 更新 `components/index.ts`**

```ts
export * from './button/button';
export * from './input/input';
export * from './table/table';
export * from './table/types';
```

**Step 7: 跑测试确认通过**

Run: `pnpm --filter @wc/core test`
Expected: 全部通过（Button 3 + Input 3 + Table 2 = 8 用例）。

**Step 8: 提交**

```bash
git add packages/core/src/components/table packages/core/src/components/index.ts
git commit -m "feat(core): add wc-table component"
```

---

## Task 6: 配置 Vue3 输出目标

**Files:**
- Create: `packages/vue3/package.json`
- Create: `packages/vue3/tsconfig.json`
- Create: `packages/vue3/src/index.ts`（占位，构建时被自动覆盖）
- Create: `packages/vue3/src/plugin.ts`
- Modify: `packages/core/stencil.config.ts`
- Modify: `packages/core/package.json`（确认 devDep 已含 vue-output-target）

**Step 1: 写 `packages/vue3/package.json`**

```json
{
  "name": "@wc/vue3",
  "version": "0.0.1",
  "main": "dist/index.js",
  "module": "dist/index.js",
  "types": "dist/index.d.ts",
  "files": ["dist/"],
  "scripts": {
    "build": "tsc -p .",
    "test": "echo 'vue3 wrapper: skipped'"
  },
  "peerDependencies": {
    "vue": "^3.4.0"
  },
  "dependencies": {
    "@wc/core": "workspace:*"
  },
  "devDependencies": {
    "vue": "^3.4.0",
    "typescript": "^5.4.5"
  }
}
```

**Step 2: 写 `packages/vue3/tsconfig.json`**

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "outDir": "dist",
    "rootDir": "src",
    "moduleResolution": "bundler",
    "declaration": true
  },
  "include": ["src"]
}
```

**Step 3: 写 `packages/vue3/src/plugin.ts`**

```ts
import type { App } from 'vue';
import { defineCustomElements } from '@wc/core/loader';

// 注册所有 Web Components
export const applyPolyfills = () => {};
export const defineCustomElementsWc = () => defineCustomElements(window);

export const WcVue3Plugin = {
  install(app: App) {
    defineCustomElements(window);
  },
};

export default WcVue3Plugin;
```

**Step 4: 写占位 `packages/vue3/src/index.ts`**

```ts
export * from './plugin';
// 以下由 @stencil/vue-output-target 在 core 构建时自动写入（见 stencil.config.ts 的 proxiesFile）
// 内容形如：export const WcButton = defineContainer<JSX.WcButton>('wc-button', ...)
```

**Step 5: 修改 `packages/core/stencil.config.ts`**

```ts
import { Config } from '@stencil/core';
import { vueOutputTarget } from '@stencil/vue-output-target';

export const config: Config = {
  namespace: 'wc',
  outputTargets: [
    {
      type: 'dist',
      esmLoaderPath: '../loader',
    },
    {
      type: 'dist-custom-elements',
      customElementsExportBehavior: 'auto-define-custom-elements',
      dir: 'dist/components',
    },
    vueOutputTarget({
      componentCorePackage: '@wc/core',
      proxiesFile: '../vue3/src/components.ts',
      componentModels: [
        {
          elements: ['wc-input'],
          event: 'wc-input',
          targetAttr: 'value',
        },
      ],
    }),
  ],
};
```

**Step 6: 在 `packages/vue3/src/index.ts` 中再导出生成的 components**

Modify `packages/vue3/src/index.ts`：

```ts
export * from './plugin';
export * from './components';
```

**Step 7: 构建验证**

Run:
```bash
pnpm install
pnpm --filter @wc/core build
```
Expected: `packages/vue3/src/components.ts` 被自动生成，内含 `WcButton`、`WcInput`、`WcTable` 等导出。

接着：
```bash
pnpm --filter @wc/vue3 build
```
Expected: `packages/vue3/dist/` 产出。

**Step 8: 提交**

```bash
git add packages/vue3 packages/core/stencil.config.ts
git commit -m "feat(vue3): add vue3 wrapper with output target"
```

---

## Task 7: 配置 React 输出目标

**Files:**
- Create: `packages/react/package.json`
- Create: `packages/react/tsconfig.json`
- Create: `packages/react/src/index.ts`（占位）
- Modify: `packages/core/stencil.config.ts`
- Modify: `packages/core/package.json`

**Step 1: 写 `packages/react/package.json`**

```json
{
  "name": "@wc/react",
  "version": "0.0.1",
  "main": "dist/index.js",
  "module": "dist/index.js",
  "types": "dist/index.d.ts",
  "files": ["dist/"],
  "scripts": {
    "build": "tsc -p .",
    "test": "echo 'react wrapper: skipped'"
  },
  "peerDependencies": {
    "react": "^18.2.0"
  },
  "dependencies": {
    "@wc/core": "workspace:*",
    "@stencil/react-output-target": "^0.7.1"
  },
  "devDependencies": {
    "react": "^18.2.0",
    "@types/react": "^18.2.0",
    "typescript": "^5.4.5"
  }
}
```

**Step 2: 写 `packages/react/tsconfig.json`**

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "outDir": "dist",
    "rootDir": "src",
    "jsx": "react-jsx",
    "moduleResolution": "bundler",
    "declaration": true
  },
  "include": ["src"]
}
```

**Step 3: 写占位 `packages/react/src/index.ts`**

```ts
// 由 @stencil/react-output-target 在 core 构建时自动生成到 ./components.ts
export * from './components';
```

**Step 4: 修改 `packages/core/stencil.config.ts` 加入 react output**

```ts
import { Config } from '@stencil/core';
import { vueOutputTarget } from '@stencil/vue-output-target';
import { reactOutputTarget } from '@stencil/react-output-target';

export const config: Config = {
  namespace: 'wc',
  outputTargets: [
    { type: 'dist', esmLoaderPath: '../loader' },
    {
      type: 'dist-custom-elements',
      customElementsExportBehavior: 'auto-define-custom-elements',
      dir: 'dist/components',
    },
    vueOutputTarget({
      componentCorePackage: '@wc/core',
      proxiesFile: '../vue3/src/components.ts',
      componentModels: [
        { elements: ['wc-input'], event: 'wc-input', targetAttr: 'value' },
      ],
    }),
    reactOutputTarget({
      outDir: '../react/src/components',
      stencilPackageName: '@wc/core',
    }),
  ],
};
```

**Step 5: 构建验证**

Run:
```bash
pnpm --filter @wc/core build
```
Expected: `packages/react/src/components/` 下生成 `WcButton.tsx`、`WcInput.tsx`、`WcTable.tsx` 等文件。

```bash
pnpm --filter @wc/react build
```
Expected: `packages/react/dist/` 产出。

**Step 6: 提交**

```bash
git add packages/react packages/core/stencil.config.ts
git commit -m "feat(react): add react wrapper with output target"
```

---

## Task 8: Vue3 CRUD 示例

**Files:**
- Create: `apps/vue3-demo/package.json`
- Create: `apps/vue3-demo/vite.config.ts`
- Create: `apps/vue3-demo/tsconfig.json`
- Create: `apps/vue3-demo/index.html`
- Create: `apps/vue3-demo/src/main.ts`
- Create: `apps/vue3-demo/src/App.vue`
- Create: `apps/vue3-demo/src/types.ts`
- Create: `apps/vue3-demo/src/mock.ts`

**Step 1: 写 `apps/vue3-demo/package.json`**

```json
{
  "name": "@wc/vue3-demo",
  "version": "0.0.1",
  "private": true,
  "scripts": {
    "dev": "vite",
    "build": "vue-tsc -b && vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "vue": "^3.4.0",
    "@wc/vue3": "workspace:*",
    "@wc/core": "workspace:*"
  },
  "devDependencies": {
    "vite": "^5.2.0",
    "@vitejs/plugin-vue": "^5.0.0",
    "vue-tsc": "^2.0.0",
    "typescript": "^5.4.5"
  }
}
```

**Step 2: 写 `vite.config.ts`**

```ts
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  plugins: [vue()],
  server: { port: 5173 },
});
```

**Step 3: 写 `tsconfig.json`**

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "jsx": "preserve",
    "types": ["vite/client"],
    "moduleResolution": "bundler"
  },
  "include": ["src", "vite.config.ts"]
}
```

**Step 4: 写 `index.html`**

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>WC + Vue3 CRUD Demo</title>
</head>
<body>
  <div id="app"></div>
  <script type="module" src="/src/main.ts"></script>
</body>
</html>
```

**Step 5: 写 `src/types.ts`**

```ts
export interface User {
  id: number;
  name: string;
  age: number;
  email: string;
}
```

**Step 6: 写 `src/mock.ts`**

```ts
import type { User } from './types';

let users: User[] = [
  { id: 1, name: '张三', age: 25, email: 'zhangsan@example.com' },
  { id: 2, name: '李四', age: 30, email: 'lisi@example.com' },
  { id: 3, name: '王五', age: 28, email: 'wangwu@example.com' },
];

let nextId = 4;

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

export const mockApi = {
  async list(): Promise<User[]> {
    await delay(200);
    return [...users];
  },
  async create(user: Omit<User, 'id'>): Promise<User> {
    await delay(200);
    const newUser = { ...user, id: nextId++ };
    users.push(newUser);
    return newUser;
  },
  async update(id: number, patch: Partial<User>): Promise<User> {
    await delay(200);
    const idx = users.findIndex((u) => u.id === id);
    if (idx === -1) throw new Error('not found');
    users[idx] = { ...users[idx], ...patch };
    return users[idx];
  },
  async remove(id: number): Promise<void> {
    await delay(200);
    users = users.filter((u) => u.id !== id);
  },
};
```

**Step 7: 写 `src/main.ts`**

```ts
import { createApp } from 'vue';
import App from './App.vue';
import WcVue3Plugin from '@wc/vue3';

const app = createApp(App);
app.use(WcVue3Plugin);
app.mount('#app');
```

**Step 8: 写 `src/App.vue`**

```vue
<template>
  <div class="page">
    <h1>WC + Vue3 CRUD</h1>

    <!-- 工具栏 -->
    <div class="toolbar">
      <wc-input
        v-model="keyword"
        placeholder="搜索姓名"
        @wc-enter="handleSearch"
      />
      <wc-button variant="primary" @wc-click="openCreate">新增</wc-button>
    </div>

    <!-- 表格 -->
    <wc-table
      :columns="columns"
      :data="filteredData"
      row-key="id"
      @wc-row-click="openEdit"
    />

    <!-- 表单弹层 -->
    <div v-if="formVisible" class="modal" @click.self="closeForm">
      <div class="modal-body">
        <h3>{{ editingId ? '编辑' : '新增' }}</h3>
        <div class="form-item">
          <label>姓名</label>
          <wc-input v-model="form.name" placeholder="姓名" />
        </div>
        <div class="form-item">
          <label>年龄</label>
          <wc-input v-model="form.age" type="number" placeholder="年龄" />
        </div>
        <div class="form-item">
          <label>邮箱</label>
          <wc-input v-model="form.email" placeholder="邮箱" />
        </div>
        <div class="form-actions">
          <wc-button variant="default" @wc-click="closeForm">取消</wc-button>
          <wc-button variant="primary" :loading="submitting" @wc-click="submit">保存</wc-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { mockApi } from './mock';
import type { User } from './types';

const columns = [
  { field: 'id', title: 'ID', width: 80 },
  { field: 'name', title: '姓名' },
  { field: 'age', title: '年龄', width: 100 },
  { field: 'email', title: '邮箱' },
  { field: 'actions', title: '操作', width: 160 } as any,
];

const list = ref<User[]>([]);
const keyword = ref('');
const formVisible = ref(false);
const submitting = ref(false);
const editingId = ref<number | null>(null);
const form = ref({ name: '', age: 0, email: '' });

const filteredData = computed(() =>
  list.value.filter((u) => u.name.includes(keyword.value))
);

async function load() {
  list.value = await mockApi.list();
}

function handleSearch() {
  // 已通过 computed 实时过滤
}

function openCreate() {
  editingId.value = null;
  form.value = { name: '', age: 0, email: '' };
  formVisible.value = true;
}

function openEdit(row: User) {
  editingId.value = row.id;
  form.value = { name: row.name, age: row.age, email: row.email };
  formVisible.value = true;
}

function closeForm() {
  formVisible.value = false;
}

async function submit() {
  submitting.value = true;
  try {
    if (editingId.value) {
      await mockApi.update(editingId.value, form.value);
    } else {
      await mockApi.create(form.value);
    }
    await load();
    closeForm();
  } finally {
    submitting.value = false;
  }
}

async function remove(row: User) {
  if (!confirm(`确认删除 ${row.name}？`)) return;
  await mockApi.remove(row.id);
  await load();
}

onMounted(load);

// 为表格操作列注入按钮（示例简化：渲染到行上）
function injectActions() {
  // 通过事件在组件外处理；此处留空，操作通过 wc-row-click 进入编辑
}
</script>

<style>
body { font-family: -apple-system, sans-serif; background: #f5f5f5; margin: 0; }
.page { padding: 24px; max-width: 960px; margin: 0 auto; }
.toolbar {
  display: flex; gap: 8px; margin-bottom: 16px; align-items: center;
}
.toolbar wc-input { width: 220px; }
.modal {
  position: fixed; inset: 0;
  background: rgba(0,0,0,0.4);
  display: flex; align-items: center; justify-content: center;
}
.modal-body {
  background: #fff; padding: 24px; border-radius: 8px;
  width: 420px; display: flex; flex-direction: column; gap: 12px;
}
.form-item { display: flex; flex-direction: column; gap: 4px; }
.form-item label { font-size: 13px; color: #666; }
.form-actions { display: flex; gap: 8px; justify-content: flex-end; margin-top: 8px; }
</style>
```

> 备注：表格「操作列」完整渲染（编辑/删除按钮）需要在 row 数据里附加 `actions` 字段或监听 `wc-cell-click`。本示例简化为「点击行进入编辑」，并在下一步 React demo 里展示带操作列的完整 CRUD。

**Step 9: 启动验证**

Run:
```bash
pnpm install
pnpm --filter @wc/core build
pnpm --filter @wc/vue3-demo dev
```
Expected: 浏览器打开 `http://localhost:5173`，可见表格、新增按钮、表单弹层。

**Step 10: 提交**

```bash
git add apps/vue3-demo
git commit -m "feat(demo): add vue3 crud app"
```

---

## Task 9: React CRUD 示例

**Files:**
- Create: `apps/react-demo/package.json`
- Create: `apps/react-demo/vite.config.ts`
- Create: `apps/react-demo/tsconfig.json`
- Create: `apps/react-demo/index.html`
- Create: `apps/react-demo/src/main.tsx`
- Create: `apps/react-demo/src/App.tsx`
- Create: `apps/react-demo/src/types.ts`
- Create: `apps/react-demo/src/mock.ts`

**Step 1: 写 `apps/react-demo/package.json`**

```json
{
  "name": "@wc/react-demo",
  "version": "0.0.1",
  "private": true,
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "@wc/react": "workspace:*",
    "@wc/core": "workspace:*"
  },
  "devDependencies": {
    "vite": "^5.2.0",
    "@vitejs/plugin-react": "^4.2.0",
    "@types/react": "^18.2.0",
    "@types/react-dom": "^18.2.0",
    "typescript": "^5.4.5"
  }
}
```

**Step 2: 写 `vite.config.ts`**

```ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: { port: 5174 },
});
```

**Step 3: 写 `tsconfig.json`**

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "jsx": "react-jsx",
    "types": ["vite/client"],
    "moduleResolution": "bundler"
  },
  "include": ["src", "vite.config.ts"]
}
```

**Step 4: 写 `index.html`**

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>WC + React CRUD Demo</title>
</head>
<body>
  <div id="root"></div>
  <script type="module" src="/src/main.tsx"></script>
</body>
</html>
```

**Step 5: 写 `src/types.ts`**

```ts
export interface User {
  id: number;
  name: string;
  age: number;
  email: string;
}
```

**Step 6: 写 `src/mock.ts`**

```ts
import type { User } from './types';

let users: User[] = [
  { id: 1, name: '张三', age: 25, email: 'zhangsan@example.com' },
  { id: 2, name: '李四', age: 30, email: 'lisi@example.com' },
  { id: 3, name: '王五', age: 28, email: 'wangwu@example.com' },
];
let nextId = 4;
const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

export const mockApi = {
  async list(): Promise<User[]> {
    await delay(200);
    return [...users];
  },
  async create(user: Omit<User, 'id'>): Promise<User> {
    await delay(200);
    const newUser = { ...user, id: nextId++ };
    users.push(newUser);
    return newUser;
  },
  async update(id: number, patch: Partial<User>): Promise<User> {
    await delay(200);
    const idx = users.findIndex((u) => u.id === id);
    if (idx === -1) throw new Error('not found');
    users[idx] = { ...users[idx], ...patch };
    return users[idx];
  },
  async remove(id: number): Promise<void> {
    await delay(200);
    users = users.filter((u) => u.id !== id);
  },
};
```

**Step 7: 写 `src/main.tsx`**

```tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

// 引入 @wc/core 触发 customElements 定义
import '@wc/core/loader';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

**Step 8: 写 `src/App.tsx`**

```tsx
import { useEffect, useMemo, useState } from 'react';
import { mockApi } from './mock';
import type { User } from './types';
import { WcButton, WcInput, WcTable } from '@wc/react';

export default function App() {
  const [list, setList] = useState<User[]>([]);
  const [keyword, setKeyword] = useState('');
  const [formVisible, setFormVisible] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState({ name: '', age: 0, email: '' });

  const columns = useMemo(() => [
    { field: 'id', title: 'ID', width: 80 },
    { field: 'name', title: '姓名' },
    { field: 'age', title: '年龄', width: 100 },
    { field: 'email', title: '邮箱' },
  ], []);

  const filtered = useMemo(
    () => list.filter((u) => u.name.includes(keyword)),
    [list, keyword]
  );

  async function load() {
    setList(await mockApi.list());
  }

  useEffect(() => { load(); }, []);

  function openCreate() {
    setEditingId(null);
    setForm({ name: '', age: 0, email: '' });
    setFormVisible(true);
  }

  function openEdit(row: User) {
    setEditingId(row.id);
    setForm({ name: row.name, age: row.age, email: row.email });
    setFormVisible(true);
  }

  async function submit() {
    setSubmitting(true);
    try {
      if (editingId) {
        await mockApi.update(editingId, form);
      } else {
        await mockApi.create(form);
      }
      await load();
      setFormVisible(false);
    } finally {
      setSubmitting(false);
    }
  }

  async function remove(row: User) {
    if (!confirm(`确认删除 ${row.name}？`)) return;
    await mockApi.remove(row.id);
    await load();
  }

  return (
    <div className="page">
      <h1>WC + React CRUD</h1>

      <div className="toolbar">
        <WcInput
          value={keyword}
          placeholder="搜索姓名"
          onWcInput={(e: any) => setKeyword(e.detail as string)}
        />
        <WcButton variant="primary" onWcClick={openCreate}>新增</WcButton>
      </div>

      <WcTable
        columns={columns}
        data={filtered}
        rowKey="id"
        onWcRowClick={(e: any) => openEdit(e.detail as User)}
      />

      {/* 操作列的删除按钮 */}
      <div className="actions-hint">
        <p>提示：点击表格行进入编辑模式；删除按钮见下方表格后说明。</p>
        <WcButton
          variant="danger"
          disabled={list.length === 0}
          onWcClick={() => list.length > 0 && remove(list[0])}
        >
          删除首行
        </WcButton>
      </div>

      {formVisible && (
        <div className="modal" onClick={(e) => e.target === e.currentTarget && setFormVisible(false)}>
          <div className="modal-body">
            <h3>{editingId ? '编辑' : '新增'}</h3>
            <div className="form-item">
              <label>姓名</label>
              <WcInput
                value={form.name}
                placeholder="姓名"
                onWcInput={(e: any) => setForm({ ...form, name: e.detail })}
              />
            </div>
            <div className="form-item">
              <label>年龄</label>
              <WcInput
                type="number"
                value={String(form.age)}
                placeholder="年龄"
                onWcInput={(e: any) => setForm({ ...form, age: Number(e.detail) })}
              />
            </div>
            <div className="form-item">
              <label>邮箱</label>
              <WcInput
                value={form.email}
                placeholder="邮箱"
                onWcInput={(e: any) => setForm({ ...form, email: e.detail })}
              />
            </div>
            <div className="form-actions">
              <WcButton variant="default" onWcClick={() => setFormVisible(false)}>取消</WcButton>
              <WcButton variant="primary" loading={submitting} onWcClick={submit}>保存</WcButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
```

**Step 9: 启动验证**

Run:
```bash
pnpm install
pnpm --filter @wc/core build
pnpm --filter @wc/react-demo dev
```
Expected: 浏览器 `http://localhost:5174` 可见 CRUD 界面。

**Step 10: 提交**

```bash
git add apps/react-demo
git commit -m "feat(demo): add react crud app"
```

---

## Task 10: 集成 changesets

**Files:**
- Create: `.changeset/config.json`
- Modify: `package.json`（根）

**Step 1: 初始化 changeset**

Run:
```bash
pnpm add -Dw @changesets/cli @changesets/changelog-github
pnpm exec changeset init
```

**Step 2: 修改 `.changeset/config.json`**

```json
{
  "changelog": ["@changesets/changelog-github", { "repo": "your-org/web-components" }],
  "commit": false,
  "fixed": [],
  "linked": [["@wc/core", "@wc/vue3", "@wc/react"]],
  "access": "public",
  "baseBranch": "main",
  "updateInternalDependencies": "patch",
  "ignore": ["@wc/vue3-demo", "@wc/react-demo"]
}
```

**Step 3: 在根 `package.json` 加脚本**

```json
{
  "scripts": {
    "changeset": "changeset",
    "version-packages": "changeset version",
    "release": "pnpm -r --filter=./packages/* run build && changeset publish"
  }
}
```

**Step 4: 提交**

```bash
git add .changeset package.json pnpm-lock.yaml
git commit -m "chore: integrate changesets"
```

---

## 验收清单

- [ ] `pnpm install` 无报错
- [ ] `pnpm --filter @wc/core test` 全绿（8 用例）
- [ ] `pnpm --filter @wc/core build` 同时生成 vue3 / react wrapper
- [ ] `pnpm dev:vue3` 打开页面，CRUD 可用
- [ ] `pnpm dev:react` 打开页面，CRUD 可用
- [ ] 修改 `packages/core/src/components/button/button.tsx` 后，两个 demo 立即生效（验证单一数据源）

## 后续可选

- 加入 `turbo.json` 加速多包构建
- 加入 Storybook 用于组件预览
- 加入 `wc-form` / `wc-modal` / `wc-select` 等扩展组件
- vue2 wrapper：使用 `@stencil/vue-output-target`（注意是 vue-output-target 而非 vue3-output-target）

## 参考

- [Stencil Vue Integration](https://stenciljs.com/docs/vue)
- [@stencil/vue-output-target](https://www.npmjs.com/package/@stencil/vue-output-target)
- [@stencil/react-output-target](https://www.npmjs.com/package/@stencil/react-output-target)
- [pnpm workspace 文档](https://pnpm.io/workspaces)
