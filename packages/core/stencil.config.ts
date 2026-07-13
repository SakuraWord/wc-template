import { Config } from '@stencil/core';
import { vueOutputTarget } from '@stencil/vue-output-target';

export const config: Config = {
  namespace: 'wcc',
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
