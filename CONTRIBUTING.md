# Contributing

Every icon is defined in [`scripts/generate.mjs`](scripts/generate.mjs). The output file is generated from that script, so don't edit the `.excalidrawlib` by hand. You only need Node 18 or newer; there are no dependencies to install.

## Adding or changing an icon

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

## Validation

The validator checks the file's structure and the grouping of each icon. It allows basic shapes only (no images), checks that ids are unique, and fails if the committed file doesn't match what the generator produces. CI runs it on every push and pull request.

Generation is deterministic: ids and seeds come from hashes of the icon names, so rebuilding without changes gives an identical file and diffs only show what you actually changed.
