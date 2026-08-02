# RabisNest — Build Plan

## Status note
This repo/branch had no existing `index.html`, `assets/`, or copy to preserve — it was
empty at session start. Per user decision, this build writes original brand copy from
scratch and uses **CSS/SVG-drawn visuals** (jar silhouettes, duotone panels, wordmark)
in the brand palette instead of fabricated stock photography. No files named
`jar-*.jpg` / `photo.jpg` / `logo-wordmark.jpg` are invented as fake binaries — the
"product photography" is built as layered SVG/CSS jar illustrations styled per
variety, which also gives clean control over the honey-glow palette.

## Files
- `index.html` — all markup, sections in required order/IDs
- `css/style.css` — palette, type scale, layout, motion, grain overlay
- `css/fonts.css` — self-hosted `@font-face` rules (see Assets note below)
- `js/main.js` — nav/menu, IntersectionObserver reveals, forms, frequency cards,
  reduced-motion handling
- `js/scene.js` — Three.js scroll-driven honey scene: procedural jar
  (LatheGeometry), honeycomb hexagons, pollen points, scroll-lerped camera
- `js/vendor/three.min.js` — vendored Three.js r128 build (see Assets note)
- `assets/fonts/*.woff2` — self-hosted Fraunces + Inter variable fonts
- `PLAN.md` — this file

## Assets note
This session's sandbox blocks `cdnjs.cloudflare.com` and had an intermittent
reset on the Google Fonts CSS endpoint. Rather than ship a page that depends on
external CDNs at all (fragile for a production deliverable, and un-verifiable
here), Three.js and both typefaces are vendored locally via npm/gstatic and
committed into the repo. The page has zero external network dependencies and
was verified to render identically over `http://` and `file://`.

## Sections (in order, IDs preserved)
1. Nav — wordmark (inline SVG/CSS, not a raster logo) + tagline + links + Shop Now CTA
   + hamburger
2. `#home` — 3D scene only (no product photo), headline, 2 CTAs, 3-stat row, scroll cue
3. `#origin` — dark, honeycomb/pollen glow bleed-through, hive-to-home copy
4. `#products` — 4 CSS/SVG jar cards (Himalayan, Mountain, Forest, Wild), scroll
   reveal + stagger
5. `#usps` — icon/title/copy grid
6. `#testimonials` — 3 quotes
7. `#gallery` — duotone hover-zoom tiles
8. `#subscription` — dark, selectable frequency cards, WhatsApp CTA
9. `#about` — founders Aijaz & Shahenaaz, values list
10. `#contact` — mailto form + confirmation state, WhatsApp button, reach-us facts
11. `#newsletter` — email capture + subscribed state
12. Footer — brand/Our Honey/Company/Contact columns, © 2026

## 3D scene plan
- Fixed canvas behind content, `pointer-events:none`, alpha, ACES tone mapping
- Procedural jar: LatheGeometry glass (MeshPhysicalMaterial, clearcoat, transparent,
  no transmission) + amber honey lathe (emissive) + lid mesh
- Honeycomb: extruded hexagon shapes, translucent amber, slow drift
- Pollen: Points with canvas radial-gradient sprite, additive blending, wrap-around
- Scroll progress drives lerped camera target + jar rotation/position per section beat
- `prefers-reduced-motion`: freeze to static frame, skip RAF loop after one render

## Work order
1. Scaffold HTML structure + palette/type CSS (no JS yet) → verify with dev server
2. Fill all real copy section by section
3. Add reveal-on-scroll JS + stagger, mobile nav, forms, frequency cards
4. Build product "jar" visuals (CSS/SVG) wired to reveal system
5. Build Three.js scene, wire to scroll, tune lighting/perf
6. Screenshot desktop + mobile, check reduced-motion + keyboard nav
7. Tick the Definition of Done checklist
