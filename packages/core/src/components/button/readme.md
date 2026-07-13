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
| wc-click | 点击时触发（disabled / loading 时不会触发） |

## CSS Variables

- `--wc-btn-primary-bg` / `--wc-btn-primary-color`
- `--wc-btn-default-bg` / `--wc-btn-default-color` / `--wc-btn-default-border`
- `--wc-btn-danger-bg` / `--wc-btn-danger-color`

## Usage

```html
<wc-button variant="primary">提交</wc-button>
<wc-button variant="default">取消</wc-button>
<wc-button variant="danger" loading>删除中</wc-button>
```
