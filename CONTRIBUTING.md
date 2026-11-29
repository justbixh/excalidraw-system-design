# Contributing

Every icon is defined in [`scripts/generate.mjs`](scripts/generate.mjs). The output file is generated from that script, so don't edit the `.excalidrawlib` by hand. You only need Node 18 or newer; there are no dependencies to install.

## Adding or changing an icon

There are two ways to do this: in code (this section) or by hand in Excalidraw (next section). Every icon currently has a hand-editable file in `icons/`, and that file takes priority. To change an existing icon in code, delete its file in `icons/` first.

1. In `scripts/generate.mjs`, write a drawing function (or reuse an existing one) and add a `[category, name, drawing]` row to the `ICONS` list:

   ```js
   const rateLimiter = (d) => {
     d.rect(0, 20, 100, 60, { round: true });
     d.arrow([[10, 50], [90, 50]]);
   };
   // in ICONS:
   ['networking', 'Rate Limiter', rateLimiter],
   ```

   Draw inside roughly a 100 × 100 box. The label is added underneath automatically. The category picks the fill color: `compute`, `data`, `messaging`, `networking`, `actors` or `observability`.

   For a technology icon, reuse the drawing for what the product does (Redis uses `cache`, Kafka uses `kafka`) and label it with the product's name. Don't copy logos.

   The helpers on `d` are:
   `rect`, `ellipse`, `diamond`, `circle`, `dot`, `line`, `poly` (closed, filled), `arrow`, `text`, `cylinder`, `globe`, plus `arc(...)` for curved point lists.
   Common options are `fill` (a color, or `'transparent'`), `solid` (solid fill instead of hachure), `sw` (stroke width: 2 by default, 4 for heavy strokes; the validator rejects anything thinner than 2), `dashed`, `round` (rounded corners) and `curve` (smooth lines).
   Always use `d.arrow` for arrows. It draws a softly curved shaft with a small head sized for icons. Two points get a slight bow (`bend: 0` makes it straight); three or more points let you shape the curve.
2. Run `npm run build` to regenerate `dist/system-design.excalidrawlib`.
3. Run `npm run validate`.
4. Import the file into Excalidraw and check how the icon looks.
5. Commit both the script change and the regenerated file.

## Editing icons by hand in Excalidraw

You can also draw or adjust an icon visually instead of in code. A file `icons/<Name>.excalidraw` replaces the generated icon with that name, or adds a new icon if no icon has that name. Hand-drawn files always win over the generated drawing.

Every icon already has a file in `icons/`. While a file exists, it is what goes into the library, so changing that icon's drawing in `scripts/generate.mjs` has no effect until you delete the file.

1. Open `icons/<Name>.excalidraw` and edit it. In VS Code or Obsidian, the Excalidraw plugin opens the file directly and saves back to it. In the Mac app or on excalidraw.com, use **Menu → Open**, then **Save to…** over the same file. The file should contain only that one icon.
   For a brand-new icon, draw it on an empty canvas and save it as `icons/<Name>.excalidraw`.
   If you deleted a file, `npm run eject -- <Name>` writes the generated version back. `npm run eject -- --all` restores any missing files. Neither one overwrites a file that already exists.
2. Run `npm run build`, or keep `npm run watch` running so the library rebuilds every time you save.
3. Run `npm run validate`, then import the library again. Excalidraw keeps its own copy, so remove the old items from the Library panel first.

Notes:
- `/` can't be used in a file name. Use `-` instead: `Pub-Sub.excalidraw` overrides "Pub/Sub". Matching ignores case and punctuation.
- You don't need to group the drawing. The build groups it so it drags as one unit.
- Keep the label in your drawing. Hand-drawn icons don't get one added.
- Use basic shapes and text only, with strokes no thinner than 2. Images and frames fail validation.
- Delete the file to go back to the drawing in `scripts/generate.mjs`.

## Validation

The validator checks the file's structure and the grouping of each icon. It allows basic shapes only (no images), checks that ids are unique, and fails if the committed file doesn't match what the generator produces. CI runs it on every push and pull request.

Generation is deterministic: ids and seeds come from hashes of the icon names, so rebuilding without changes gives an identical file and diffs only show what you actually changed.
