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
  @Event() wcClick!: EventEmitter<MouseEvent>;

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
