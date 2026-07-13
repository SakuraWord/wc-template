# WC Components

跨框架组件库 — 一次开发，同时支持 Vue3 与 React。

基于 **Stencil** 构建 Web Components，再通过官方 output-target 自动生成 Vue3 / React 包装层，让同一套组件在不同框架中以原生方式使用。

## 特性

- 一套源码，三处使用：原生 Web Components、Vue3、React
- 框架原生体验：Vue3 支持 `v-model`，React 支持 `onWcXxx` 事件
- Shadow DOM 隔离样式，CSS 变量可主题化
- TypeScript 全量类型
- pnpm monorepo 架构，按需引用
- Changesets 管理版本与发布

## 架构

```
                ┌─────────────────────────────┐
                │   packages/core (@wc/core) │
                │   Stencil Web Components    │
                │   - wc-button               │
                │   - wc-input                │
                │   - wc-table                │
                └─────────────┬───────────────┘
                              │ Stencil Output Targets
                ┌─────────────┴───────────────┐
                │                             │
       vue-output-target              react-output-target
                │                             │
    ┌───────────▼──────────┐      ┌───────────▼──────────┐
    │  packages/vue3       │      │  packages/react      │
    │  (@wc/vue3)          │      │  (@wc/react)         │
    │  - v-model 绑定      │      │  - onWcXxx 事件      │
    │  - WcVue3Plugin      │      │  - createComponent   │
    └───────────┬──────────┘      └───────────┬──────────┘
                │                             │
    ┌───────────▼──────────┐      ┌───────────▼──────────┐
    │  apps/vue3-demo      │      │  apps/react-demo     │
    │  CRUD 示例           │      │  CRUD 示例           │
    └──────────────────────┘      └──────────────────────┘
```

## 快速开始

### 环境要求

- Node.js >= 18
- pnpm >= 9

### 安装依赖

```bash
pnpm install
```

### 启动开发

```bash
# 启动 Stencil 核心 dev server（带 HMR）
pnpm dev:core

# 启动 Vue3 CRUD demo（端口 5173）
pnpm dev:vue3

# 启动 React CRUD demo（端口 5174）
pnpm dev:react
```

### 构建与测试

```bash
# 构建所有 packages（core → vue3 / react）
pnpm build

# 运行全部测试
pnpm test
```

## Monorepo 结构

```
web-components/
├── packages/
│   ├── core/        # @wc/core      Stencil 核心，输出 WC + loader
│   ├── vue3/        # @wc/vue3      Vue3 包装层（自动生成）
│   └── react/       # @wc/react     React 包装层（自动生成）
├── apps/
│   ├── vue3-demo/   # Vue3 CRUD 示例
│   └── react-demo/  # React CRUD 示例
├── .changeset/      # Changesets 配置
└── docs/plans/      # 设计与实现计划
```

## 组件用法

### 原生 Web Components

直接通过 `@wc/core/loader` 注册自定义元素即可在任何前端项目使用。

```html
<script type="module">
  import { defineCustomElements } from '@wc/core/loader';
  defineCustomElements(window);
</script>

<wc-button variant="primary">提交</wc-button>
<wc-input placeholder="请输入"></wc-input>
<wc-table columns="..." data="..."></wc-table>
```

### Vue3

```ts
// main.ts
import { createApp } from 'vue';
import App from './App.vue';
import { WcVue3Plugin } from '@wc/vue3';

createApp(App).use(WcVue3Plugin).mount('#app');
```

```vue
<template>
  <wc-input v-model="keyword" placeholder="搜索" @wc-enter="onSearch" />
  <wc-button variant="primary" @wc-click="onSubmit">提交</wc-button>
  <wc-table :columns="columns" :data="rows" @wc-row-click="onRowClick" />
</template>
```

### React

```tsx
import { WcButton, WcInput, WcTable } from '@wc/react';

export function App() {
  return (
    <>
      <WcInput
        value={keyword}
        onWcInput={(e: CustomEvent<string>) => setKeyword(e.detail)}
      />
      <WcButton variant="primary" onWcClick={onSubmit}>提交</WcButton>
      <WcTable
        columns={columns}
        data={rows}
        onWcRowClick={(e: CustomEvent) => console.log(e.detail)}
      />
    </>
  );
}
```

## 组件 API

### wc-button

| Prop | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| variant | `'primary' \| 'default' \| 'danger'` | `'primary'` | 按钮样式 |
| size | `'small' \| 'medium' \| 'large'` | `'medium'` | 按钮尺寸 |
| disabled | `boolean` | `false` | 禁用 |
| loading | `boolean` | `false` | 加载中（自动禁用并显示 spinner） |
| type | `'button' \| 'submit' \| 'reset'` | `'button'` | 原生 type |

**事件：** `wcClick` (MouseEvent) — disabled / loading 时不触发

### wc-input

| Prop | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| value | `string` | `''` | 当前值（Vue3 支持 v-model） |
| placeholder | `string` | `''` | 占位符 |
| disabled | `boolean` | `false` | 禁用 |
| readonly | `boolean` | `false` | 只读 |
| type | `'text' \| 'password' \| 'number'` | `'text'` | 输入类型 |

**事件：**
- `wcInput` (string) — 输入时触发
- `wcBlur` (FocusEvent) — 失焦时触发
- `wcEnter` (string) — 回车时触发

### wc-table

| Prop | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| columns | `TableColumn[]` | `[]` | 列配置 |
| data | `TableRow[]` | `[]` | 数据源 |
| rowKey | `string` | `'id'` | 行唯一标识字段名 |
| emptyText | `string` | `'暂无数据'` | 空数据文案 |

```ts
interface TableColumn {
  field: string;        // 字段名
  title: string;        // 表头标题
  width?: number | string;
  render?: (row: any, index: number) => string;  // 自定义渲染
}

interface TableRow {
  [key: string]: any;
  id?: string | number;
}
```

**事件：**
- `wcRowClick` (TableRow) — 行点击
- `wcCellClick` ({ row, column }) — 单元格点击

## 主题化

所有组件支持通过 CSS 变量定制主题：

```css
:root {
  /* Button */
  --wc-btn-primary-bg: #1677ff;
  --wc-btn-primary-color: #fff;
  --wc-btn-default-bg: #fff;
  --wc-btn-default-border: #d9d9d9;
  --wc-btn-danger-bg: #ff4d4f;

  /* Input */
  --wc-input-border: #d9d9d9;
  --wc-input-border-focus: #1677ff;
  --wc-input-bg: #fff;

  /* Table */
  --wc-table-bg: #fff;
  --wc-table-header-bg: #fafafa;
  --wc-table-border: #f0f0f0;
  --wc-table-row-hover: #f5faff;
}
```

## 版本管理

本项目使用 [Changesets](https://github.com/changesets/changesets) 管理版本与发布。

```bash
# 1. 创建变更记录（交互式选择包与版本类型）
pnpm changeset

# 2. 消费 changeset，更新版本号与 CHANGELOG
pnpm version

# 3. 构建 + 发布到 npm
pnpm release
```

## 技术栈

| 类别 | 技术 |
|------|------|
| Web Components | Stencil 4 |
| 框架包装 | @stencil/vue-output-target, @stencil/react-output-target |
| 构建工具 | Vite (demo), Stencil (core), tsc (wrappers) |
| 包管理 | pnpm workspace |
| 版本管理 | Changesets |
| 测试 | Jest + Stencil testing |
| 语言 | TypeScript |

## License

MIT
