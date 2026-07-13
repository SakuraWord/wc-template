import { Config } from '@stencil/core';
import { vueOutputTarget } from '@stencil/vue-output-target';
import { reactOutputTarget } from '@stencil/react-output-target';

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
      externalRuntime: false,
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
    reactOutputTarget({
      outDir: '../react/src/components',
      stencilPackageName: '@wc/core',
    }),
  ],
};
