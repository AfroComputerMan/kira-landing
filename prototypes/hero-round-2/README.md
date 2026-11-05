# Hero animation prototypes, round 2

Four landing hero ideas to work from later. They are standalone pages, outside `src/` and `public/`, so Astro neither builds nor deploys them.

Each one started as a one-line brief, was expanded with the `blank-page` skill (ai-config) into references and beats, and was built by Opus from that brief alone. The brief sits next to each page as `brief.md`.

| Folder | Idea |
|---|---|
| `pixel-kira/` | Cross-stitch pixel art on graph paper. The statement re-stitches into a sampler of category bands while a pixel Kira opens his eyes and winks. |
| `pixel-shophouse/` | The statement drops resolution into blocks, tilts to isometric and pours into a pixel shophouse, one room per category, with the closing balance on the roof sign. |
| `fruit-stickers/` | Die-cut fruit stickers: the headline slaps on as stickers, every row flips into a ringgit sticker that sorts into rows, and Kira rolls in on an oval label and winks. |
| `wrapper-print/` | Two-ink Malaysian wrapper print: the statement unrolls, rows rain into wax-paper slips (makan, transport, bil, belanja) and Kira rises between them and winks. |

To view them, serve this folder and open one of the subfolders:

```bash
python3 -m http.server 8000 --directory prototypes/hero-round-2
# http://localhost:8000/pixel-kira/
```

`kit/` holds what the pages share: `kira-mascot-eyes.svg` (the mascot with open-eye, wink and blink states inside `#kira-eye-left` and `#kira-eye-right`), the logo, and the Bricolage Grotesque and Inter variable fonts with their OFL licences. `fruit-stickers/gsap.min.js` is GSAP under its standard licence.

The amounts and merchants on screen are made up. The copy sticks to the site's current claims.
