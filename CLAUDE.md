# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

An Excalidraw icon library for backend system design diagrams. The library file is `dist/system-design.excalidrawlib`, meant for import through Excalidraw's Library panel and for submission to libraries.excalidraw.com. Node 18+, no dependencies, no `npm install`.

## Commands

```sh
npm run build              # regenerate dist/system-design.excalidrawlib
npm run validate           # structural checks + fails if dist is stale (also `npm test`; CI runs this)
npm run watch              # rebuild on changes in scripts/ or icons/
npm run eject -- <Name>    # write a generated icon to icons/<Name>.excalidraw.md (never overwrites)
npm run eject -- --all     # write every missing icon file
```

No linter and no other tests: `validate` is the whole check. After any change to `scripts/` or `icons/`, run `build` and then `validate`, and commit `dist/` together with the source change.

## Architecture

**Two sources feed one output, and hand-drawn files win.**

1. `scripts/generate.mjs` draws every icon in code. The `ICONS` array near the bottom is the library contents in panel order: `[category, name, drawingFn, opts?]`. Drawing functions get a builder `d` (`rect`, `ellipse`, `diamond`, `circle`, `dot`, `line`, `poly`, `arrow`, `text`, `cylinder`, `globe`) plus the `arc()` helper. The category picks the fill color from `PALETTE`. A name label is added under each icon unless `{ label: false }` is passed.
2. `icons/<Name>.excalidraw.md` (Obsidian Excalidraw plugin notes, compressed or plain JSON) holds hand-edited Excalidraw scenes. Plain `<Name>.excalidraw` files still work; keep one format per name. In `build()`, each file replaces the generated icon whose name matches. Matching ignores case and punctuation, so `Pub-Sub.excalidraw.md` replaces "Pub/Sub". A file with an unknown name becomes a new icon appended at the end. **Every icon currently has a file in `icons/`**, so editing a drawing function in `generate.mjs` does nothing until that icon's file is deleted. Hand-drawn files get no auto label, and the build appends the icon's group id so the icon drags as one unit.

The output is deterministic. Element ids, seeds and group ids are hashes of `name/index`, and `CREATED` is a fixed timestamp. `validate.mjs` imports `build()` and `serialize()` and compares the result byte-for-byte with `dist`, so a hand edit to `dist` always fails validation.

## Design rules (enforced or intentional)

- Only basic Excalidraw shapes and text: no images, frames, links or brand logos. Technology icons (Kafka, Redis, …) reuse the generic drawing for what the product does and carry the product name as the label. The validator enforces the allowed shape types.
- Strokes are 2 or thicker; the validator rejects thinner ones. Use 4 for heavy emphasis.
- Draw arrows inside icons with `d.arrow`, never Excalidraw arrow elements. `d.arrow` draws a curved `line` shaft plus a small chevron, because Excalidraw's own arrowheads (~30px) are too big for ~100px icons. Two-point arrows get a slight bow (`bend`, default 0.06; 0 makes them straight).
- Text uses `fontFamily: 1` (Virgil) for compatibility, and its width is estimated (`shortcut:` comment in `d.text`).
- Element ids only need to be unique within one item, because Excalidraw assigns fresh ids when an icon is placed.
