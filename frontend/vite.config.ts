import react from '@vitejs/plugin-react';
import { resolve } from 'path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import svgr from "vite-plugin-svgr";

const rootDir = fileURLToPath(new URL('.', import.meta.url));

export default defineConfig({
  plugins: [svgr(), react()],
  resolve: {
    tsconfigPaths: true,
    alias: {
      $fonts: resolve(rootDir, './src/vendor/fonts'),
      $assets: resolve(rootDir, './src/assets'),
    }
  },
  build: {
    assetsInlineLimit:0,
  },
  css: {
    preprocessorOptions: {
      scss: {
        loadPaths: [resolve(rootDir, './src')],
        additionalData: `
          @use "scss/variables" as *;
          @use "scss/mixins";
        `,
      },

    }
  },

})
