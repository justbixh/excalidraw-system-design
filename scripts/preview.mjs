// Renders docs/preview.svg: every icon in the built library on a light canvas, in library order.
// Run: node scripts/preview.mjs   (no dependencies; the SVG is what README.md shows)
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from './generate.mjs';

const OUT = fileURLToPath(new URL('../docs/preview.svg', import.meta.url));
const COLS = 8, CELL = 170, TILE = 150, MARGIN = 40, HEAD = 130, ICON = 96;
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const fill = (c) => (c === 'transparent' ? 'none' : c);

const bounds = (els) => {
  const pts = els.flatMap((e) => (e.points ? e.points.map(([x, y]) => [e.x + x, e.y + y]) : [[e.x, e.y], [e.x + e.width, e.y + e.height]]));
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
};
function shape(e) {
  const st = `fill="${fill(e.backgroundColor)}" stroke="${fill(e.strokeColor)}" stroke-width="${e.strokeWidth}" stroke-linejoin="round" stroke-linecap="round"${e.strokeStyle === 'dashed' ? ' stroke-dasharray="8 6"' : ''}`;
  if (e.type === 'rectangle') {
    const r = e.roundness ? (e.roundness.value ?? Math.min(32, Math.min(e.width, e.height) * 0.25)) : 0;
    return `<rect x="${e.x}" y="${e.y}" width="${e.width}" height="${e.height}" rx="${r}" ${st}/>`;
  }
  if (e.type === 'ellipse') return `<ellipse cx="${e.x + e.width / 2}" cy="${e.y + e.height / 2}" rx="${e.width / 2}" ry="${e.height / 2}" ${st}/>`;
  if (e.type === 'line' || e.type === 'arrow') return `<polyline points="${e.points.map(([x, y]) => `${e.x + x},${e.y + y}`).join(' ')}" ${st}/>`;
  return ''; // text inside an icon is skipped: the tile caption already names it
}

const { libraryItems: items } = build();
const bare = (els) => els.filter((e) => e.type !== 'text');
const rows = Math.ceil(items.length / COLS), W = MARGIN * 2 + COLS * CELL - (CELL - TILE), H = HEAD + MARGIN + rows * CELL;
const tiles = items.map(({ name, elements }, i) => {
  const x = MARGIN + (i % COLS) * CELL, y = HEAD + Math.floor(i / COLS) * CELL;
  const [x0, y0, x1, y1] = bounds(bare(elements)), w = x1 - x0, h = y1 - y0, s = Math.min(ICON / w, ICON / h, 1.3);
  const tx = x + TILE / 2 - ((x0 + x1) / 2) * s, ty = y + 14 + ICON / 2 - ((y0 + y1) / 2) * s;
  return `<rect x="${x}" y="${y}" width="${TILE}" height="${TILE}" rx="16" fill="#f5f5f7"/><g transform="translate(${tx} ${ty}) scale(${s})">${bare(elements).map(shape).join('')}</g><text x="${x + TILE / 2}" y="${y + TILE - 14}" font-size="13" text-anchor="middle" fill="#6b6b76" font-family="Helvetica, Arial, sans-serif">${esc(name.split(' | ')[0])}</text>`;
});
writeFileSync(OUT, `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="100%" height="100%" fill="#ffffff"/><text x="${MARGIN}" y="68" font-size="34" font-weight="700" fill="#1e1e1e" font-family="Helvetica, Arial, sans-serif">Excalidraw System Design</text><text x="${MARGIN}" y="98" font-size="16" fill="#6b6b76" font-family="Helvetica, Arial, sans-serif">${items.length} icons for backend architecture diagrams</text>${tiles.join('')}</svg>\n`);
console.log(`Wrote ${OUT} (${items.length} icons)`);
