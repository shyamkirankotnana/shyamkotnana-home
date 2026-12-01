# Shyam's City: shyamkotnana.com home page

The home page of [shyamkotnana.com](https://shyamkotnana.com/): a cartoon island city at sunset where each building opens a part of the site. Built with Vite, three.js, GSAP ScrollTrigger, Lenis and anime.js. The free tools live separately in [shyamkotnana.com/tools](https://github.com/shyamkirankotnana/shyamkotnana.com/tree/main/tools).

## Edit the text

Everything you read on the page (headline, case files, career history, tools, contact links) is in [`src/content.js`](src/content.js). It is rendered into `index.html` at build time, so search engines get real HTML.

Contact fields (`email`, `linkedin`, `instagram`, `whatsapp`) are empty by default and their buttons stay hidden until you fill them in.

## Run it

```bash
npm install
npm run dev      # local preview
npm run build    # static files in dist/
```

## Checks

- `?selftest=1` runs the built-in checks and shows `SELFTEST PASS n/n`.
- `?nowebgl=1` forces the hand-drawn SVG map that phones without WebGL (and visitors who prefer reduced motion) see.

## Deploy

`dist/` is a plain static site with relative paths. Put its contents at the web root next to the existing `tools/` folder, and add a 1200x630 `og.png` at the root for link previews.

## Licence

MIT. © 2026 Shyamkiran Kotnana.
