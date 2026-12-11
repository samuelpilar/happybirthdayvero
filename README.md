# The Princess of the Butterfly Woods

A living storybook for Vero's twenty-third winter (19 December 2026).

A closed book lies on a desk, with a butterfly resting on its cover. The arrow opens it. Ten chapters follow, page by page. In Chapter VIII the illustration leaves its page and becomes the knight's own desk, where the book he is making is the one in the reader's hands. At the end, the book closes on the same desk, with something new on the cover.

Last year's gift is kept, untouched, at [`2025/index.html`](2025/index.html).

## Reading it locally

Any static file server works. From the project folder:

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000/>. Opening `index.html` straight from the disk also mostly works, but a server is closer to how it will be read.

- **The arrows** at the bottom turn the pages forwards and backwards. Nothing needs scrolling: the page never moves under the reader's finger.
- On a phone, a **sideways swipe** also turns a page. On a computer, the **← / →** keys, Space, or one turn of the mouse wheel do the same. **Home** goes to the cover and **End** to the last page.
- **The magnifying glass** shows the entire illustration at the largest size that fits on screen. Glints still work there. Close it with Escape, the × button or a tap outside the picture. The desk in Chapter VIII has its own full-screen sequence.
- **Soft glints** in the illustrations can be touched or clicked. Each one hides a small discovery.
- **Sound** is off until the speaker icon (top right) is pressed. It is made in the browser; nothing is downloaded.
- **"Open it again"** at the end returns to the closed book.
- With *reduce motion* set in the system, nothing moves on its own and page turns become cuts.
- Without JavaScript, the whole text can still be read as a plain manuscript.

## How it is built

| Part | File |
| --- | --- |
| The manuscript (all text, as selectable HTML) | `index.html` |
| Paper, binding, typography, living details | `css/storybook.css`, `css/binding.css`, `css/desk.css` |
| Scenes: painted layers, characters, ambient life, discoveries | `js/scenes.js` |
| Illustrated plates, foreground details and props | `assets/plates/` |
| Butterfly, drawing hand, particles and fire | `js/sprites.js` |
| The book engine: binding, page turns, Chapter VIII, epilogue, navigation, sound | `js/book.js` |
| GSAP 3 (vendored, no CDN) | `js/vendor/` |
| EB Garamond (the typeface of *For the Connoisseur*), vendored | `assets/fonts/` |

The engine builds one master timeline of the whole book, with a resting point on every page. Each arrow press plays it to the next or previous resting point. Only the pages near the reader are live. Everything else is paused, and its images are not loaded until it comes near.

See [`ASSETS.md`](ASSETS.md) for where every image comes from, what is procedural, what was tested and how, and what could still be improved.

## Privacy

This project contains photographs of a real person, details of her life and lines from her unpublished poems. It is marked `noindex`. **It is not meant to be published without the express consent of its author.** That includes pushing it to a public repository, because anything pushed to a public GitHub repository can be read by anyone.
