# Post 01 assets

- `pdf-to-cad-post.png` — the post image, screenshot of `card.html` at 1080×1350 (headless Chrome).
- No demo link on the image, in the post or in a comment (user decision 2026-10-24).
- `card.html` — the card. Inputs under `src/`.
- `src/plan-views.png` — Type 06 plan sheet from the project repo, cropped to the drawing views only (title block, architect, project name, addresses and offer numbers are outside the crop).
- `src/eq-blur.png` — one equipment-schedule page, Gaussian-blurred so no vendor or contact text is legible.
- `src/render-wire-straight.png` — our own three.js render of the generated STEP model (from the demo's STL export), wireframe mode, straight on, with a bloom pass. Rendered with `social/video/reel` composition `CadRenderCard`, props `{"wire":true,"yaw":3.14,"pitch":0.1,"zoom":1.0,"fov":30,"look":[0,-0.1,0]}`; glow added in Python (screen two Gaussian blurs of the bright pixels, cyan-tinted).

Numbers on the card and in the post come from the demo page: 108 components extracted, 348 measurements retained, 150 evidence records linked, 611 STEP solids, 7 documented gaps. Do not use the demo's "100% supervised similarity" figure.
