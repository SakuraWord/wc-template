import type { App } from 'vue';
import { defineCustomElements } from '@wc/core/loader';

export const applyPolyfills = () => {};
export const defineCustomElementsWc = () => defineCustomElements(window);

export const WcVue3Plugin = {
  install(app: App) {
    defineCustomElements(window);
  },
};

export default WcVue3Plugin;
