import { Config } from '@stencil/core';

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
  ],
};
