import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  const rawBase = env.BASE_PATH ?? '';
  const basePath = (rawBase.startsWith('/') ? rawBase : '') as '' | `/${string}`;

  return {
    plugins: [
      sveltekit({
        preprocess: vitePreprocess(),
        adapter: adapter({
          pages: 'build',
          assets: 'build',
          fallback: '404.html',
          precompress: false,
          strict: true
        }),
        paths: {
          base: basePath
        }
      })
    ]
  };
});
