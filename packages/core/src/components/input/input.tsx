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
  @Event() wcInput!: EventEmitter<string>;
  /** 失焦事件 */
  @Event() wcBlur!: EventEmitter<FocusEvent>;
  /** 回车事件 */
  @Event() wcEnter!: EventEmitter<string>;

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
            onKeyDown={this.handleKeydown}
            onBlur={(e) => this.wcBlur.emit(e)}
          />
        </div>
      </Host>
    );
  }
}
