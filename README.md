# astro-csp-solid-repro

Minimal reproduction: with `security.csp` enabled, a Solid `client:load` island
fails to hydrate in production (`astro build` + `astro preview`), because
Astro doesn't hash the Solid renderer's hydration bootstrap script.

## Reproduce

```sh
npm install
npm run build
npm run preview
```

Open the preview URL in a browser, open devtools, and click the "Count"
button. You'll see in the console:

```
Executing inline script violates the following Content Security Policy
directive 'script-src ...'. Either the 'unsafe-inline' keyword, a hash
('sha256-7Q4kBYfKmy9czl9wLmwebZQyetds8mTm3jrOuCYWmfg='), or a nonce
('nonce-...') is required to enable inline execution. The action has been
blocked.

[astro-island] Error hydrating /_astro/Counter.*.js TypeError: Cannot read
properties of undefined (reading 's')
```

The counter does not increment — the island never hydrates.

This does **not** repro in `astro dev`, since CSP is only applied in built
output.

## Workaround

In `astro.config.mjs`, manually add the hash of Solid's hydration script to
`security.csp.scriptDirective.hashes`:

```js
security: {
  csp: {
    scriptDirective: {
      hashes: ['sha256-7Q4kBYfKmy9czl9wLmwebZQyetds8mTm3jrOuCYWmfg='],
    },
  },
},
```

(See the commented-out block in `astro.config.mjs`.) With this in place, the
island hydrates correctly.

## Root cause

`@astrojs/solid-js`'s server renderer exposes
`renderHydrationScript: () => generateHydrationScript()`
(`@astrojs/solid-js-renderer/dist/server.js`), which returns Solid's inline
bootstrap script. Astro core emits this as a `renderer-hydration-script`
render instruction, but when `security.csp` is enabled, Astro only hashes its
own island scripts for `script-src` — it never hashes the renderer's
hydration script — so the browser blocks it under CSP.
