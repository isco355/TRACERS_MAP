import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

import svelte from '@astrojs/svelte';

export default defineConfig({
  vite: {
    plugins: [tailwindcss()],
  },

  server: {
    host: true, // listens on 0.0.0.0
    port: 4321, // optional custom port
  },

  integrations: [svelte()],
  site: 'https://isco355.github.io',
  base: '/TRACERS_MAP',
});
