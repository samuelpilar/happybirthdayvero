# The Princess of the Butterfly Woods

A living storybook for Vero's twenty-third winter (19 December 2026).

A closed book lies on a desk, with a butterfly resting on its cover. Scrolling opens it. Ten chapters follow, page by page. In Chapter VIII the illustration leaves its page and becomes the knight's own desk, where the book he is making is the one in the reader's hands. Scrolling on, the book closes on the same desk, with something new on the cover.

Last year's gift is kept, untouched, at [`2025/index.html`](2025/index.html).

## Reading it locally

Any static file server works. From the project folder:

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000/>. Opening `index.html` straight from the disk also mostly works, but a server is closer to how it will be read.

- **Scroll** or swipe to read. The book rests on each page, and every motion runs backwards when scrolling back.
- **← / →** (or the small arrows at the bottom) go to the previous or next page. **Home** goes to the cover and **End** to the last page.
- **Soft glints** in the illustrations can be touched or clicked. Each one hides a small discovery.
- **Sound** is off until the speaker icon (top right) is pressed. It is made in the browser; nothing is downloaded.
- **"Open it again"** at the end returns to the closed book.
- With *reduce motion* set in the system, nothing moves on its own and page turns become cuts.
- Without JavaScript, the whole text can still be read as a plain manuscript.

## How it is built

| Part | File |
| --- | --- |
| The manuscript (all text, as selectable HTML) | `index.html` |
| Paper, binding, typography, living details | `css/storybook.css` |
| Scenes: painted layers, characters, ambient life, discoveries | `js/scenes.js` |
| Butterfly, knight, cats, particles (runtime SVG) | `js/sprites.js` |
| The book engine: binding, page turns, Chapter VIII, epilogue, navigation, sound | `js/book.js` |
| GSAP 3 + ScrollTrigger + ScrollToPlugin (vendored, no CDN) | `js/vendor/` |
| EB Garamond (the typeface of *For the Connoisseur*), vendored | `assets/fonts/` |

The engine builds one master timeline and scrubs it with the scroll position, snapping gently to each page. The page does not hijack the scroll: the document scrolls normally and the book follows. Only the pages near the reader are live. Everything else is paused, and its images are not loaded until it comes near.

See [`ASSETS.md`](ASSETS.md) for where every image comes from, what is procedural, what was tested and how, and what could still be improved.

## Privacy

This project contains photographs of a real person, details of her life and lines from her unpublished poems. It is marked `noindex`. **It is not meant to be published without the express consent of its author.** That includes pushing it to a public repository, because anything pushed to a public GitHub repository can be read by anyone.
