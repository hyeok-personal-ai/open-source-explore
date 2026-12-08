import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

const dataDirectory =
  process.env.TRENDING_DATA_DIR ?? fileURLToPath(new URL('../local-data', import.meta.url));

export default defineConfig({
  base: './',
  plugins: [
    react(),
    {
      name: 'local-trending-data',
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          if (req.method !== 'GET' || req.url?.split('?')[0] !== '/data/trending.json') {
            next();
            return;
          }
          void readFile(resolve(dataDirectory, 'output/trending.json')).then(
            (data) => {
              res.setHeader('Content-Type', 'application/json; charset=utf-8');
              res.setHeader('Cache-Control', 'no-store');
              res.end(data);
            },
            (error: NodeJS.ErrnoException) => {
              res.statusCode = error.code === 'ENOENT' ? 404 : 500;
              res.end();
            },
          );
        });
      },
    },
  ],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/app/test-setup.ts'],
  },
});
