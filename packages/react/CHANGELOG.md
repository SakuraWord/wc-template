# @wc/react

## 0.1.0

### Minor Changes

- 首次发布：跨框架组件库（Stencil Web Components + Vue3/React 包装层）

  包含三个核心组件：

  - `wc-button`：按钮组件（3 种变体、3 种尺寸、disabled/loading 状态、wcClick 事件）
  - `wc-input`：输入框组件（支持 v-model、placeholder、disabled、wcInput/wcBlur/wcEnter 事件）
  - `wc-table`：表格组件（columns/data 配置、行点击事件、空状态文案）

  三个发布包：

  - `@wc/core`：Stencil 核心库，输出 dist + custom-elements + loader
  - `@wc/vue3`：Vue3 包装层（自动生成 proxiesFile，支持 v-model）
  - `@wc/react`：React 包装层（自动生成 createComponent，事件名转 onWcXxx）

### Patch Changes

- Updated dependencies []:
  - @wc/core@0.1.0
