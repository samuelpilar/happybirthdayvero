# Assets, sources and honest notes

Everything visible in the book was made inside this project. No photograph, poem or personal material was sent to any external service. All image processing ran locally (Node, headless Chromium, Python with Pillow and OpenCV).

## 1. What exists, and how it was made

### Painted scenes — `assets/art/*.webp` (procedural)

The scenes are written as SVG by `tools/art/scenes.mjs` and `tools/art/lib.mjs`. The painterly look comes from SVG filters: displacement, granulation, edge darkening, washes and paper grain. Each scene is then rasterised once, in local headless Chromium, to transparent WebP layers by `tools/art/render.mjs`.

**Palette** (from *For the Connoisseur*):

| Name | Value |
| --- | --- |
| grey paper | `#b7b7b7` / `#dcd9cf` |
| moss ink | `#274e13` |
| gilt | `#b48a3c` |
| violet | `#6e5185` |
| blue bear | `#34507a` |
| anemone white | `#f5f2ea` |

**Layers.** Most scenes have a background (`-bg`) layer and a foreground (`-fg`) layer that moves slightly when the camera drifts. Six scenes are a single background layer. Every scene is 1200 × 1600 world units, except the desk at 1800 × 1800.

| Scene | Layers | Content |
| --- | --- | --- |
| frame | bg, fg | gilt arched frame around a dark painted forest pierced by light |
| beyond | bg, cloud, fg | the edge of the maps, a winding path, a pink cloud |
| nymph | bg, fg | rain, a puddle holding the sky, ferns |
| hollow | bg, fg | old oak, rolled poems, a lipstick on a root, a moss bed |
| road | bg, fg | southern pampas, an ombú tree, signpost |
| edge | bg, fg | the last milestone ("here the maps end"), the sword |
| meeting | bg, log, fg | fallen oak with an open book |
| herbarium | bg | nine pressed flowers, the last one a pink cloud |
| doorstep | bg, bear, fg | "Please knock. No surprises.", clean dishes, too-sweet perfume, a blue stone bear |
| hearth | bg, fg | campfire at night, pot, buckwheat |
| wings | bg, fg | dusk clearing with a pool of light |
| stems | bg | stems for four butterflies |
| snow | bg | sundial with a small crown at XII |
| gifts | bg | winter glade with a stone seat |
| birthday | bg, fg | winter morning, anemones, garlands |
| letter | bg | mossy stone |
| kneel | bg, fg | dusk clearing |
| desk | bg | the knight's desk from above (1800 × 1800) |

**Support textures.** `paper.webp` is a tileable paper texture. `mask.webp` is the watercolour edge used for every illustration and for the Chapter VIII frame.

### Vero — `assets/chars/` (her own photographs, stylised locally)

- **`nymph.webp`** comes from the photo in the green fern dress with a flower crown. It was stylised with `tools/stylize_portrait.py`: mean-shift and bilateral smoothing, XDoG ink lines and a moss-green grade.
- **`princess.webp`** comes from the illustrated portrait in the lilac gown, processed the same way.
- **`study5.webp`, `study6.webp`, `study7.webp`** are graphite pencil studies of three of her photos, made with `tools/sketch_portrait.py`. They lie on the knight's desk.

At runtime the portraits blink (eyelids painted at measured eye positions), breathe, and are crossed by dappled light. **They are stylised photographs composited into painted scenes, not hand-drawn illustrations.** See section 4.

### Light — `assets/light/`

Grayscale light maps from her photos of leaf shadows on a wall (`leaflight-warm`, `windowlight`), and the mock-orange photo (`jasmine`, currently unused). They become the moving dappled light in several scenes.

### Sketches — `assets/sketches/`

Five of the finished illustrations (beyond, nymph, meeting, wings, birthday) were captured from the running book. They were turned into pencil-and-sepia drafts by `tools/sketch_scene.py`. These are what the knight has been drawing.

### Runtime sprites — `js/sprites.js` (procedural SVG)

- **The butterfly.** Ivory wings veined in moss, charcoal tips with three white dots, and a violet eye ringed in gold. It is the same on every page. There are four other variants for the flock.
- **The knight.** A paper-doll rig with six poses: stand, walk, offer, sit, stir and kneel. There is also an overhead view at the desk. **He never has a face**: the great helm shows only a dark visor slit.
- **Other sprites:** the cats that are not hers, fireflies, rain, snow, petals, sparks, flames, and the pressed anemone of the epilogue.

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
| The hearth | the bowl of buckwheat; the blush under the helmet |
| The four butterflies | their names; one flies off when approached |
| The four impossible gifts | each crossed out when touched |
| The sundial | XII, her hour |
| The letter | its postscript |
| Chapter IV | the floating words in their languages |

Two lines need a note:

- **The sword.** This line and the bear's line are adapted from *For the Connoisseur*. In the book they are attributed only to "a book the knight keeps".
- **The herbarium.** All nine names come from her own work. Eight are titles from the two acts of her collection: Becoming, Roots, May, Constancy, Floral Fragrance, Faith, Neglected Garden and Sea. *Pink Cloud* is the name of her first collection.

## 3. What was tested, and how

The book is read with the arrows only; it never scrolls. Testing used Playwright, with Chromium and WebKit (the engine of Safari), on emulated devices.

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

## 4. Possible upgrades

These are optional; nothing in the book is a placeholder. The book is complete as it is. If one day hand-painted illustrations are wanted (by an illustrator, or by an image tool **only with Vero's consent for her likeness**), each scene can be replaced layer for layer.

**How to replace a scene.**

- Keep the file names in `assets/art/` and the world size: 1200 × 1600 px, or 1800 × 1800 px for the desk.
- Export `-bg` as an opaque WebP and `-fg` as a transparent WebP.
- The camera positions in `js/scenes.js` (`cam` and `drift`) say which part of each picture is framed. The characters and sprites are placed in the same world coordinates.

**Style for any replacement.** Ink line and loose watercolour on grey-ivory paper, like a 1900s fairy-tale plate. Use the palette above, with soft light falling through leaves. Avoid glossy digital rendering. The knight is always in full plate with a great helm and a blue cloak, and his face is never visible.

**Scene prompts** (the characters are added at runtime and should not be painted in):

| Scene | Prompt |
| --- | --- |
| beyond | where the last road on the map ends and the paper turns into forest; a winding path, a faint pink cloud, a compass rose fading into blank paper |
| nymph | a rainy forest glade, a puddle reflecting a pale sky, ferns in the foreground tall enough to hide a figure's waist |
| hollow | the hollow of an ancient oak holding rolled poems tied with ribbons; a moss bed at its foot; a lipstick on a root |
| road | the southern pampas at dawn, a lone ombú tree, pampas grass, a signpost |
| edge | the last milestone carved "here the maps end", a sword leaned against it, a root across the path |
| meeting | a fallen oak in a quiet wood, an open book on the trunk |
| herbarium | a herbarium sheet with nine pressed flowers and blank paper labels, the last specimen a small pink cloud |
| doorstep | an arched door in a tree, a sign "Please knock. No surprises.", clean dishes on a stump, a perfume bottle on a mushroom shelf, a sleeping blue stone bear |
| hearth | a campfire at night in the forest, a small pot, a bowl of buckwheat |
| wings | a dusk clearing where light falls in pieces through the leaves |
| stems | soft bokeh, tall stems where four butterflies can land |
| snow | a snowy glade with a sundial whose XII is crowned |
| gifts | a winter glade with a flat stone to sit on |
| birthday | a winter morning in a northern forest, white anemones blooming in the snow in a ring, jasmine garlands between the spruces |
| letter | a mossy stone in a sunlit clearing |
| kneel | a dusk clearing with ferns in the foreground |
| desk | a walnut desk seen exactly from above, candle, inkwell, quill, a cup of white anemones, a small blue bear figurine, scattered blank sheets, a pencil, a ruler, twine |

**Vero as a painted figure.** The stylised photographs could become true illustrations of her as the nymph (fern-embroidered green dress, white flower crown, autumn-red hair, moss-green eyes) and as the princess (lilac gown, small crown of violet stones, violet heart pendant). Make them only with her consent if her photos are used as reference. Keep the transparent background and similar proportions. The eyelid positions for blinking are listed in `FIGURES` in `js/scenes.js` and would need re-measuring.

## 5. Rebuilding the art

```bash
NODE_PATH=$(npm root -g) node tools/art/render.mjs
```

```bash
NODE_PATH=$(npm root -g) node tools/art/render.mjs nymph hollow
```

The first command renders every scene; the second renders only the scenes named. This needs Playwright with Chromium, and Python 3 with Pillow and OpenCV. Temporary renders go to `tools/art/.tmp/`, which is ignored by git.
