# Assets, sources and honest notes

The new artwork was generated from visual descriptions using OpenAI image generation. No personal photos, manuscript pages or poems were supplied as image references or prompt text. The reader loads the artwork locally. The original portrait files, studies and manuscript are unchanged.

## 1. What exists, and how it was made

### Illustrated plates and binding

The 19 portrait paintings in `assets/plates/` provide 20 illustrated pages. The two birthday pages share a setting and use different framing, characters and lights. Chapter VIII uses the square walnut desk in `assets/art/desk-bg.webp` and its smaller phone version in `assets/art/m/`.

The portrait paintings were generated in groups of four, separated locally and encoded as 537 × 716 WebP files. The coordinate system remains 1200 × 1600 units for the portraits and 1800 × 1800 for the desk. Use `js/scenes.js` for camera positions, interactive areas and animation cues. The plate filename follows the scene name unless the definition supplies a `plate` override. The magnifying glass moves the same animated scene to a dialog and fits the entire painting inside it.

The ferns, cats, four gift objects and sealed envelope are transparent WebP details in the same folder. The knight and woodland maiden in the narrative paintings are fictional, viewed from behind or with faces hidden. The two portrait scenes use the existing local images described below.

The textured leather and pressed flower on the cover are local SVG designs in `assets/art/morocco.svg` and `assets/art/anemone.svg`. The gilt lettering, page edges and gutter lighting are in `css/binding.css`.

**Palette** (from *For the Connoisseur*):

| Name | Value |
| --- | --- |
| grey paper | `#b7b7b7` / `#dcd9cf` |
| moss ink | `#274e13` |
| gilt | `#b48a3c` |
| violet | `#6e5185` |
| blue bear | `#34507a` |
| anemone white | `#f5f2ea` |

**Support textures.** `paper.webp` is a tileable paper texture. `mask.webp` is the watercolour edge used for every illustration and for the Chapter VIII frame.

### Vero — `assets/chars/` (her own photographs, stylised locally)

- **`nymph.webp`** comes from the photo in the green fern dress with a flower crown. It was stylised with `tools/stylize_portrait.py`: mean-shift and bilateral smoothing, XDoG ink lines and a moss-green grade.
- **`princess.webp`** comes from the illustrated portrait in the lilac gown, processed the same way.
- **`study5.webp`, `study6.webp`, `study7.webp`** are graphite pencil studies of three of her photos, made with `tools/sketch_portrait.py`. They lie on the knight's desk.

At runtime the portraits blink (eyelids painted at measured eye positions), breathe, and are crossed by dappled light. **Their original stylisation is retained.**

### Light — `assets/light/`

Grayscale light maps from her photos of leaf shadows on a wall (`leaflight-warm`, `windowlight`), and the mock-orange photo (`jasmine`, currently unused). They supply the dappled light on the desk and on the woodland portrait in the desktop edition.

### Sketches — `assets/sketches/`

Five illustrations from the original procedural edition (beyond, nymph, meeting, wings, birthday) were captured from the running book. They were turned into pencil-and-sepia drafts by `tools/sketch_scene.py`. These remain on the desk as early studies.

### Runtime sprites — `js/sprites.js`

- The butterfly uses one transparent generated texture in `assets/chars/swallowtail.webp`. SVG clipping separates the wings from the body so they can move independently. Four colour variations share the texture.
- The knight at the desk uses `assets/chars/knight-overhead.webp`. Three clipped regions share one painting so the wrist follows the elbow as the pen moves.
- GSAP controls the scene clocks. A small canvas draws the moving flames above the painted logs. CSS animates sparks, steam, rain, snow, fireflies and petals. The figures inside the narrative paintings stay still. On reduced motion, automatic movement stops.

### Sound — `js/book.js` (procedural)

Wind, rain, birds, fire, the quill and the page swish are all synthesised with WebAudio at runtime. There are no audio files. The sound is off until the reader turns it on.

### Third-party (vendored, no CDN)

- **GSAP 3** is in `js/vendor/`. Since version 3.13 GSAP is free for all uses.
- **EB Garamond** is in `assets/fonts/` (SIL Open Font License, via `@fontsource`).

## 2. Easter eggs (all drawn from the provided materials)

| Where | Discovery |
| --- | --- |
| The painted frame (title page) | "Do you see the light in the darkness, reaching out to you?" |
| The sword at the milestone | "He had no weapons — is that why he earned trust?" |
| The blue bear on the desk | "Forest paths will show the way to a forgotten bear." |
| The rolled poems in the hollow | *Pink Cloud* |
| The lipstick on the root | her lipstick |
| The herbarium | labels written in: Becoming, Roots, May, Constancy, Floral Fragrance, Faith, Neglected Garden, Sea, Pink Cloud |
| The doorstep | the patient bear; the clean dishes |
| The hearth | the bowl of buckwheat; the firelight on the helmet |
| The four butterflies | their names; one flies off when approached |
| The four impossible gifts | each crossed out when touched |
| The sundial | XII, her hour |
| The letter | its postscript |
| Chapter IV | the floating words in their languages |

Two lines need a note:

- **The sword.** This line and the bear's line are adapted from *For the Connoisseur*. In the book they are attributed only to "a book the knight keeps".
- **The herbarium.** All nine names come from her own work. Eight are titles from the two acts of her collection: Becoming, Roots, May, Constancy, Floral Fragrance, Faith, Neglected Garden and Sea. *Pink Cloud* is the name of her first collection.

## 3. What was tested, and how

The new edition was exercised with Playwright in Chromium at 360 × 640, 390 × 844, 768 × 1024 and 1440 × 900. The checks covered all 26 navigation stops, the interactive details, enlarged illustrations and the return to the cover. These are simulated viewports.

### Earlier procedural edition

The historical results and memory measurements below apply to the earlier artwork. WebKit has not been retested with the new assets.

| Check | Result |
| --- | --- |
| Whole book read with the on-screen arrows only, Chromium on an emulated Pixel 7 | every page, the Chapter VIII twist and the epilogue reached; back arrow, swipe and end state work; no errors; the page never scrolls |
| Same read-through, WebKit on an emulated iPhone 13 | every page reached with no errors |
| Key moments rendered in WebKit on an iPhone 13 (cover, opening, a turn, the whole twist, closing, dedication) | drawn correctly |
| Chapter VIII twist frame by frame, Chromium at 1440 × 900 | seamless |
| Earlier layout checks at 1440 × 900, 390 × 844, 1024 × 1366 and 1366 × 1024 | correct |
| Frame rate, Chromium on an emulated Pixel 7 with software rendering | 17–35 frames per second |

Fixed for Safari: it ignored `backface-visibility`, which showed the inside of the cover instead of the cover. The book now hides the faces turned away from the reader itself.

On iPhone, Chapter VIII made Safari run out of memory and stop with an error. Graphics memory was measured in Chromium on an emulated iPhone 13 and Moto G4. At the heaviest moment of Chapter VIII it fell from about 1.4 GB to under 0.5 GB, and to about 0.2 GB in the middle of the sequence. Decoded image memory now stays around 50–100 MB instead of growing to 250 MB as the book is read. What changed:

- **Phone mode.** Phones (narrow screens) get the illustrations at three-quarter size, from `assets/art/m/`. They also get fewer particles (snow, petals, fireflies) and no light layer over the portraits.
- **Only nearby pages are kept.** Pages far from the reader release their pictures, and pages out of view are not drawn.
- **Chapter VIII.** The sequence exists only while it plays. Its candle and glints are still. The table behind it is not drawn while it fills the screen. Its watercolour frame moves and stretches instead of being redrawn.
- **Simpler motion.** Light overlays stay still. Animations use plain 2D transforms. The candle is drawn above the large layers. Clipping containers can no longer scroll.

The memory figures are Chromium's rough count of graphics layers; Safari keeps its own, which cannot be read here.

**Not verified** (the tools here do not allow it):

- A real iPhone or Android phone. Smoothness and memory on a real device can only be judged there.
- Safari's frame rate. Headless WebKit barely runs animation frames, so speed cannot be measured with it, only correctness.
- Firefox.
- A real screen reader.
- How the procedural sound actually sounds.

## 4. Earlier procedural artwork

The original SVG scene generator lives in `tools/art/scenes.mjs` and `tools/art/lib.mjs`. The old background and foreground assets remain available for reference. The new illustrated plates are independent of this generator. Running the original renderer with no scene arguments also overwrites the new desk. Select specific non-desk scenes if revisiting that edition.

Keep personal photographs and unpublished writing local. Obtain the subject’s consent before using any of her photos as references for new artwork.
