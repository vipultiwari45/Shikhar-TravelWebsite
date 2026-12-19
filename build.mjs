import { build } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import { cpSync, mkdirSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();

// Build classic IIFE JS + CSS bundle into ./assets so index.html works via file:// AND http://
await build({
  configFile: false,
  root,
  plugins: [tailwindcss()],
  publicDir: false,
  build: {
    outDir: 'assets',
    emptyOutDir: true,
    cssCodeSplit: false,
    lib: {
      entry: resolve(root, 'src/main.js'),
      name: 'ShikharApp',
      formats: ['iife'],
      fileName: () => 'app.js',
    },
    rollupOptions: {
      output: {
        assetFileNames: (assetInfo) =>
          assetInfo.names?.some((n) => n.endsWith('.css')) ? 'app.css' : '[name][extname]',
      },
    },
  },
});

// Mirror standalone files into ./dist for `vite preview` and deployment
const distDir = resolve(root, 'dist');
rmSync(distDir, { recursive: true, force: true });
mkdirSync(distDir, { recursive: true });
cpSync(resolve(root, 'index.html'), resolve(distDir, 'index.html'));
cpSync(resolve(root, 'assets'), resolve(distDir, 'assets'), { recursive: true });
cpSync(resolve(root, 'images'), resolve(distDir, 'images'), { recursive: true });

console.log('Built standalone bundle in ./assets and ./dist (compatible with file:// and HTTP servers).');
