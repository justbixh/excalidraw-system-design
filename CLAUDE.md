# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

An Excalidraw icon library for backend system design diagrams. The library file is `dist/system-design.excalidrawlib`, meant for import through Excalidraw's Library panel. Node 18+, no dependencies, no `npm install`.

## Commands

```sh
npm run build              # regenerate dist/system-design.excalidrawlib
npm run validate           # structural checks + fails if dist is stale (also `npm test`; CI runs this)
npm run preview            # regenerate docs/preview.svg from the built library
npm run watch              # rebuild on changes in scripts/ or logos-mono.excalidraw.md
```

No linter and no other tests: `validate` is the whole check. After any change to `scripts/` or `logos-mono.excalidraw.md`, run `build` and then `validate` (and `preview` if the icons changed), and commit `dist/` and `docs/preview.svg` together with the source change.

## Architecture

**One board is the source of truth.** `logos-mono.excalidraw.md` is an Excalidraw board (Obsidian plugin note, plain or compressed JSON) where each frame is one icon and the frame name is the icon name. `build()` in `scripts/generate.mjs` turns exactly those frames into library items:

- Frames are ordered by reading order (rows top to bottom in 60px bands, then left to right); that is the panel order.
- Duplicate frame names get a number (`Server`, `Server 2`).
- Positions become relative to the frame (inside `PAD`), shapes outside any frame are ignored, an empty or unnamed frame throws.
- The board is drawn for a dark canvas (white marks, `#181818` knockouts). When the board background is dark, `#ffffff` and `#181818` are swapped to `#1e1e1e` and `#ffffff`, so the library works on a light canvas. Other colours are kept.
- Missing fields are normalised (`link`, `boundElements`, `groupIds`), `index` is rebuilt per icon, and the icon's group id is appended so it drags as one unit.

`backup/board.excalidraw.md` is the earlier pastel set. Nothing reads it. `scripts/generate.mjs` still contains the code-drawn `ICONS` and `makeDrawer` builder; they are only the fallback when the board file is missing, so editing them does nothing while the board exists. `scripts/preview.mjs` renders `docs/preview.svg` (every built icon on a tile, no text from inside the icons).

The output is deterministic: element ids come from the board file, item and group ids are hashes of the name, and `CREATED` is a fixed timestamp. `validate.mjs` imports `build()` and `serialize()` and compares the result byte-for-byte with `dist`, so a hand edit to `dist` always fails validation.

**Search keywords.** Excalidraw's library search matches only the item name, so `build()` appends the words from `scripts/keywords.mjs` to each name (`PostgreSQL | postgres pg db sql ...`). Keys are the frame name in lower case without a `(style)` suffix or trailing number. Item ids still hash the plain name, and `validate` fails for an icon with no keywords.

## Design rules (enforced or intentional)

- Only basic Excalidraw shapes and text: rectangles, ellipses, diamonds, lines, arrows, text. No images, frames inside icons, or links. The validator enforces the allowed types.
- Strokes are 2 or thicker; the validator rejects thinner ones. Solid marks use a transparent stroke and a fill.
- Technology marks (Kafka, Redis, ...) are converted from Simple Icons (CC0), Lucide (ISC) and Devicon (MIT) path data; product marks belong to their owners. Keep the README's "Sources and licenses" section up to date when adding marks.
- Don't edit the board while it is open in Obsidian from a script without care: the plugin merges by element id and rewrites the file. Prefer new element ids, and mark replaced elements `isDeleted` with a higher `version`.
- Element ids only need to be unique within one item, because Excalidraw assigns fresh ids when an icon is placed.
