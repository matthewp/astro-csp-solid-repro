// @ts-check
import { defineConfig } from 'astro/config';
import solidJs from '@astrojs/solid-js';
import node from '@astrojs/node';

// https://astro.build/config
export default defineConfig({
  output: 'server',
  adapter: node({ mode: 'standalone' }),
  integrations: [solidJs()],
  security: {
    csp: true,
    // Workaround: uncomment to fix hydration. Astro doesn't hash the Solid
    // renderer's hydration bootstrap script (`renderer-hydration-script`),
    // so it has to be added manually.
    // csp: {
    //   scriptDirective: {
    //     hashes: ['sha256-7Q4kBYfKmy9czl9wLmwebZQyetds8mTm3jrOuCYWmfg='],
    //   },
    // },
  },
});
