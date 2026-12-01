# Contributing

You only need Node 18 or newer; there are no dependencies to install.

## How the library is made

`dist/system-design.excalidrawlib` is generated. Don't edit it by hand: `npm run validate` fails if it differs from what `npm run build` produces.

Every icon lives on one Excalidraw board, [`logos-mono.excalidraw.md`](logos-mono-bkp2.excalidraw.md). Each **frame** is one icon, and the frame's name is the icon's name. The board is an Obsidian Excalidraw plugin note, so open it with that plugin (it saves back to the same file). [`backup/board.excalidraw.md`](backup/board.excalidraw.md) is the earlier pastel set, kept for reference; the build ignores it.

## Adding or changing an icon

1. Open `logos-mono.excalidraw.md`.
2. To change an icon, edit the shapes inside its frame. To add one, create a frame, name it, and draw inside it.
3. For a new icon, add a line for its name to `scripts/keywords.mjs` (e.g. `'postgresql': 'postgres pg db sql ...'`). Excalidraw's library search only matches the item name, so the build appends these words to the name and `validate` fails for an icon without them.
4. Run `npm run build`, then `npm run validate`.
5. Run `npm run preview` to refresh `docs/preview.svg`.
6. Import `dist/system-design.excalidrawlib` into Excalidraw and check how the icon looks (remove the old items from the Library panel first, since Excalidraw keeps its own copy).
7. Commit the board, `dist/` and `docs/preview.svg` together.

## Rules the build relies on

- **Draw for a dark canvas.** Marks are white (`#ffffff`) and holes or knockouts are the canvas colour (`#181818`). The build swaps those two colours to dark ink and white so the library works on Excalidraw's default light canvas. Other colours (such as pastel fills) are kept as they are. Set the board's background to a dark colour, or the swap is skipped.
- **Keep every shape inside its frame.** Anything outside a frame is ignored, and an empty frame fails the build. Positions are stored relative to the frame, so you can move a frame freely.
- **Basic shapes only:** rectangles, ellipses, diamonds, lines, arrows and text. Images are rejected, and so are links.
- **Strokes are 2 or thicker.** Use `transparent` as the stroke colour for solid filled shapes.
- **Frame names become icon names.** Two frames with the same name get a number added (`Server`, `Server 2`). The library panel follows reading order on the board: rows from top to bottom, then left to right.
- **Don't nest frames.** Elements are grouped by the build so an icon drags as one unit.

## Sources

Marks were converted from Simple Icons, Lucide and Devicon paths into flat polygons and strokes (see the licenses in the README). When you add a mark from another source, check its license and add a line to the README's "Sources and licenses" section.

## Fallback generator

`scripts/generate.mjs` also contains the code that drew the first version of the library (the `ICONS` list). It is only used if `logos-mono.excalidraw.md` is missing, so editing it has no effect while the board exists.
