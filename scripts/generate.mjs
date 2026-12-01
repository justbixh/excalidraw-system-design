// Builds dist/system-design.excalidrawlib from the icon definitions below.
// Run: npm run build   (no dependencies, Node 18+)
import { writeFileSync, mkdirSync, readFileSync, readdirSync, existsSync } from 'node:fs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { KEYWORDS, baseName } from './keywords.mjs';

export const OUT = fileURLToPath(new URL('../dist/system-design.excalidrawlib', import.meta.url));
// Hand-drawn icons: icons/<Name>.excalidraw replaces the generated icon with that name, or adds a new one.
// One board holds every icon as a named frame; see boardIcons(). It is the main source of the library.
export const BOARD = fileURLToPath(new URL('../logos-mono.excalidraw.md', import.meta.url));
const ICONS_DIR = fileURLToPath(new URL('../icons/', import.meta.url));

// Fixed timestamp + hash-derived ids/seeds keep the output byte-stable, so diffs only show real changes.
const CREATED = Date.UTC(2026, 10, 30);
const INK = '#1e1e1e';
const WHITE = '#ffffff';
const PALETTE = {
  compute: '#a5d8ff',
  data: '#b2f2bb',
  messaging: '#ffec99',
  networking: '#d0bfff',
  actors: '#ffc9c9',
  observability: '#ffd8a8',
};

const hash = (s) => createHash('sha1').update(s).digest();
const makeId = (s) => hash(s).toString('base64url').slice(0, 20);
const makeSeed = (s) => hash(s).readUInt32BE(0) >>> 1;
// shortcut: fractional-index keys for < 3844 elements per icon (1-digit or 2-digit integer part).
const B62 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
const fracIndex = (i) => (i < 62 ? `a${B62[i]}` : `b${B62[Math.floor(i / 62)]}${B62[i % 62]}`);
const r2 = (n) => Math.round(n * 100) / 100;

// Points along an ellipse arc; angles in degrees, y grows downward (90 = bottom, 270 = top).
export function arc(cx, cy, rx, ry, from, to, steps = 10) {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const a = ((from + ((to - from) * i) / steps) * Math.PI) / 180;
    return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)];
  });
}

function makeDrawer(name, fillColor) {
  const elements = [];
  const groupId = makeId(`${name}/group`);
  let n = 0;

  // o: fill (color | 'transparent'), solid, sw (stroke width, 2 = medium, 4 = heavy), dashed, round, curve, stroke
  const base = (type, x, y, width, height, o = {}) => {
    const key = `${name}/${n++}`;
    const el = {
      id: makeId(key),
      type,
      x: r2(x),
      y: r2(y),
      width: r2(width),
      height: r2(height),
      angle: 0,
      strokeColor: o.stroke ?? INK,
      backgroundColor: o.fill ?? fillColor,
      fillStyle: o.solid ? 'solid' : 'hachure',
      strokeWidth: o.sw ?? 2,
      strokeStyle: o.dashed ? 'dashed' : 'solid',
      roughness: 1,
      opacity: 100,
      groupIds: [groupId],
      frameId: null,
      roundness: o.round ? { type: 3 } : null,
      seed: makeSeed(key),
      version: 1,
      versionNonce: makeSeed(`${key}/nonce`),
      isDeleted: false,
      boundElements: null,
      updated: CREATED,
      link: null,
      locked: false,
      index: fracIndex(elements.length), // 2.x sorts by this fractional index
    };
    elements.push(el);
    return el;
  };

  const path = (pts, o, closed) => {
    if (closed) pts = [...pts, pts[0]];
    const xs = pts.map((p) => p[0]);
    const ys = pts.map((p) => p[1]);
    const [x0, y0] = pts[0];
    const el = base('line', x0, y0, Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys), {
      fill: closed ? undefined : 'transparent',
      ...o,
    });
    Object.assign(el, {
      roundness: o.curve ? { type: 2 } : null,
      points: pts.map(([x, y]) => [r2(x - x0), r2(y - y0)]),
      lastCommittedPoint: null,
      startBinding: null,
      endBinding: null,
      startArrowhead: null,
      endArrowhead: null,
    });
    if (closed) el.polygon = true;
    return el;
  };

  const d = {
    rect: (x, y, w, h, o) => base('rectangle', x, y, w, h, o),
    ellipse: (x, y, w, h, o) => base('ellipse', x, y, w, h, o),
    diamond: (x, y, w, h, o) => base('diamond', x, y, w, h, o),
    circle: (cx, cy, r, o) => base('ellipse', cx - r, cy - r, 2 * r, 2 * r, o),
    dot: (cx, cy, r = 3) => d.circle(cx, cy, r, { fill: INK, solid: true }),
    line: (pts, o = {}) => path(pts, o, false),
    poly: (pts, o = {}) => path(pts, o, true),
    // A softly curved shaft plus a small chevron head. Excalidraw's own arrowheads are ~30px,
    // far too big inside a 100px icon. Two points get a slight bow (o.bend, 0 = straight);
    // pass 3+ points to shape the curve yourself.
    arrow: (pts, o = {}) => {
      if (pts.length === 2) {
        const [[x1, y1], [x2, y2]] = pts;
        const bend = o.bend ?? 0.06;
        pts = [pts[0], [(x1 + x2) / 2 - (y2 - y1) * bend, (y1 + y2) / 2 + (x2 - x1) * bend], pts[1]];
      }
      d.line(pts, { curve: true, ...o });
      const [tx, ty] = pts.at(-1);
      const [px, py] = pts.at(-2);
      const a = Math.atan2(ty - py, tx - px);
      const wing = (s) => [tx - 9 * Math.cos(a + s * 0.5), ty - 9 * Math.sin(a + s * 0.5)];
      d.line([wing(1), [tx, ty], wing(-1)], { sw: o.sw });
    },
    // Centered on cx unless o.align === 'left' (then x = cx).
    text: (str, cx, y, o = {}) => {
      const size = o.size ?? 16;
      const lines = str.split('\n');
      // shortcut: width is estimated from char count (Virgil ~0.55em); Excalidraw re-measures once the text is edited.
      const w = Math.max(...lines.map((l) => l.length)) * size * 0.55;
      const h = lines.length * size * 1.25;
      const align = o.align ?? 'center';
      const el = base('text', align === 'left' ? cx : cx - w / 2, y, w, h, { fill: 'transparent', ...o });
      Object.assign(el, {
        text: str,
        originalText: str,
        fontSize: size,
        fontFamily: 1, // Virgil: the hand-drawn font every Excalidraw version knows
        textAlign: align,
        verticalAlign: 'top',
        containerId: null,
        autoResize: true,
        lineHeight: 1.25,
      });
      return el;
    },
    cylinder: (x, y, w, h, o) => {
      const rx = w / 2, ry = w * 0.14, cx = x + rx;
      const body = [
        [x, y + ry],
        [x, (y + y + h) / 2],
        ...arc(cx, y + h - ry, rx, ry, 180, 0),
        [x + w, (y + y + h) / 2],
        ...arc(cx, y + ry, rx, ry, 0, -180).slice(0, -1),
      ];
      d.poly(body, { curve: true, ...o });
      d.ellipse(x, y, w, 2 * ry, o);
      return { rx, ry, cx };
    },
    globe: (x, y, s, o) => {
      d.ellipse(x, y, s, s, o);
      d.ellipse(x + s * 0.3, y, s * 0.4, s, { fill: 'transparent' });
      d.line([[x, y + s / 2], [x + s, y + s / 2]]);
      for (const f of [0.22, 0.78]) {
        const half = (s / 2) * Math.sqrt(1 - (2 * f - 1) ** 2);
        d.line([[x + s / 2 - half, y + s * f], [x + s / 2 + half, y + s * f]]);
      }
    },
  };
  return { d, elements };
}

// ---------------------------------------------------------------------------
// Drawings. Draw inside roughly 0..100 x 0..100 (wider is fine); the icon's
// name is added underneath as a label automatically.
// ---------------------------------------------------------------------------

// Compute
const server = (d) => {
  for (const y of [0, 34, 68]) {
    d.rect(0, y, 100, 28, { round: true });
    d.dot(14, y + 14, 4);
    d.line([[30, y + 14], [62, y + 14]]);
    for (const x of [74, 82, 90]) d.line([[x, y + 8], [x, y + 20]]);
  }
};
const container = (d) => {
  d.rect(0, 18, 100, 64);
  for (const x of [20, 40, 60, 80]) d.line([[x, 26], [x, 74]]);
};
const fn = (d) => {
  d.rect(0, 0, 100, 100, { round: true });
  d.line([[28, 20], [40, 20], [70, 82]], { sw: 4 });
  d.line([[53, 48], [32, 82]], { sw: 4 });
};
const worker = (d) => {
  const teeth = 9, pts = [];
  for (let k = 0; k < teeth * 4; k++) {
    const a = (k * 2 * Math.PI) / (teeth * 4);
    const r = k % 4 < 2 ? 48 : 38;
    pts.push([50 + r * Math.cos(a), 50 + r * Math.sin(a)]);
  }
  d.poly(pts);
  d.circle(50, 50, 15, { fill: WHITE, solid: true });
};
const cronJob = (d) => {
  d.ellipse(0, 0, 100, 100);
  d.circle(50, 50, 40, { fill: WHITE, solid: true });
  for (const a of [0, 90, 180, 270]) d.line([arc(50, 50, 40, 40, a, a, 1)[0], arc(50, 50, 32, 32, a, a, 1)[0]]);
  d.line([[50, 50], [50, 24]]);
  d.line([[50, 50], [70, 60]]);
  d.dot(50, 50, 3);
};
const microservice = (d) => {
  d.poly(arc(50, 50, 50, 46, 0, 300, 5));
  d.poly(arc(50, 50, 22, 20, 0, 300, 5), { fill: WHITE, solid: true });
};
const cluster = (d) => {
  d.rect(0, 0, 120, 100, { fill: 'transparent', dashed: true, round: true });
  for (const [x, y] of [[12, 14], [66, 14], [12, 56], [66, 56]]) {
    d.rect(x, y, 42, 30, { round: true });
    d.rect(x + 14, y + 9, 14, 12, { fill: WHITE, solid: true });
  }
};

// Data stores
const database = (d) => d.cylinder(10, 0, 80, 100);
const labeledDb = (str, size = 20) => (d) => {
  database(d);
  d.text(str, 50, 46, { size });
};
const cache = (d) => {
  database(d);
  d.poly([[56, 32], [38, 62], [50, 62], [44, 88], [66, 54], [54, 54], [62, 32]], { fill: '#ffd43b', solid: true });
};
const bucket = (d) => {
  d.poly([[5, 15], [18, 90], ...arc(50, 90, 32, 8, 180, 0, 8), [95, 15]]);
  d.ellipse(5, 5, 90, 20);
};
const search = (d) => {
  d.circle(40, 40, 32, { fill: WHITE, solid: true });
  for (const [y, w] of [[30, 34], [40, 40], [50, 28]]) d.line([[40 - w / 2, y], [40 + w / 2, y]]);
  d.line([[63, 63], [94, 94]], { sw: 4 });
};
const warehouse = (d) => {
  const { rx, ry, cx } = d.cylinder(0, 0, 100, 100);
  for (const y of [40, 68]) d.line(arc(cx, y, rx, ry, 180, 0), { curve: true });
};
const ring = (d) => {
  d.circle(50, 50, 36, { fill: 'transparent' });
  for (let a = -90; a < 270; a += 60) {
    const [x, y] = arc(50, 50, 36, 36, a, a, 1)[0];
    d.circle(x, y, 11);
  }
};
const kvTable = (d) => {
  d.rect(0, 10, 100, 80, { round: true });
  d.rect(6, 34, 88, 50, { fill: WHITE, solid: true });
  d.line([[36, 34], [36, 84]]);
  for (const y of [51, 67]) d.line([[6, y], [94, y]]);
  d.text('K', 21, 13, { size: 18 });
  d.text('V', 65, 13, { size: 18 });
};

// Messaging
const queue = (d) => {
  d.rect(0, 25, 100, 50, { round: true });
  for (const x of [10, 32, 54, 76]) d.rect(x, 35, 14, 30, { fill: WHITE, solid: true });
};
const stream = (d) => {
  for (const y of [18, 56]) {
    for (let i = 0; i < 5; i++) {
      const last = i === 4;
      d.rect(i * 20, y, 20, 26, last ? { fill: 'transparent', dashed: true } : {});
      if (!last) d.text(String(i), i * 20 + 10, y + 4, { size: 14 });
    }
  }
};
const pubSub = (d) => {
  d.circle(12, 50, 12);
  d.arrow([[26, 50], [50, 50]]);
  d.circle(70, 50, 18);
  for (const y of [14, 50, 86]) {
    d.arrow([[90, 50], [106, 50 + (y - 50) * 0.6], [124, y]]);
    d.circle(138, y, 12);
  }
};
const kafka = (d) => {
  d.arrow([[0, 50], [28, 50]]);
  d.rect(32, 6, 90, 88, { round: true });
  for (const y of [16, 42, 68]) {
    for (let i = 0; i < 4; i++) d.rect(40 + i * 18, y, 18, 16, { fill: WHITE, solid: true });
  }
  d.arrow([[124, 50], [152, 50]]);
};
const rabbit = (d) => {
  d.arrow([[0, 50], [24, 50]]);
  d.diamond(26, 28, 44, 44);
  d.arrow([[70, 46], [86, 32], [102, 22]]);
  d.arrow([[70, 54], [86, 68], [102, 78]]);
  for (const y of [10, 66]) {
    d.rect(104, y, 50, 24, { round: true });
    for (const x of [111, 125, 139]) d.rect(x, y + 5, 8, 14, { fill: WHITE, solid: true });
  }
};

// Networking
const loadBalancer = (d) => {
  d.ellipse(0, 0, 100, 100);
  d.line([[8, 50], [28, 50]]);
  d.dot(32, 50, 4);
  for (const y of [26, 50, 74]) d.arrow([[36, 50], [58, 50 + (y - 50) * 0.45], [82, y]]);
};
const apiGateway = (d) => {
  d.rect(32, 0, 36, 100, { round: true });
  for (const y of [22, 50, 78]) d.arrow([[0, y], [100, y]], { bend: 0.04 });
};
const cdn = (d) => {
  d.globe(10, 10, 80);
  for (const a of [45, 135, 225, 315]) {
    const [x, y] = arc(50, 50, 48, 48, a, a, 1)[0];
    d.dot(x, y, 6);
  }
};
const dns = (d) => {
  d.line([[50, 6], [50, 100]], { sw: 4 });
  d.line([[30, 100], [70, 100]]);
  d.poly([[50, 14], [88, 14], [100, 27], [88, 40], [50, 40]]);
  d.poly([[50, 50], [12, 50], [0, 63], [12, 76], [50, 76]]);
};
const firewall = (d) => {
  d.rect(0, 10, 100, 80);
  for (let row = 0; row < 4; row++) {
    const y = 10 + row * 20;
    if (row) d.line([[0, y], [100, y]]);
    for (const x of row % 2 ? [25, 75] : [50]) d.line([[x, y], [x, y + 20]]);
  }
};
const lock = (d) => {
  d.line(arc(50, 42, 22, 26, 180, 360), { curve: true, sw: 4 });
  d.rect(14, 42, 72, 56, { round: true });
  d.circle(50, 62, 7, { fill: INK, solid: true });
  d.line([[50, 66], [50, 82]], { sw: 4 });
};
const cloud = (d) => {
  d.poly([
    [100, 76],
    ...arc(24, 60, 16, 16, 90, 250, 6),
    ...arc(44, 40, 22, 22, 180, 320, 6),
    ...arc(72, 36, 18, 18, 220, 340, 5),
    ...arc(96, 56, 20, 20, 250, 450, 7),
  ].map(([x, y]) => [x - 2, y + 4]));
};
const boundary = (d) => {
  d.rect(0, 0, 240, 160, { fill: 'transparent', dashed: true, round: true });
  d.text('VPC / Region', 14, 10, { align: 'left' });
};

// Actors
const user = (d) => {
  d.circle(50, 24, 22);
  d.poly(arc(50, 100, 42, 42, 180, 360, 12));
};
const browser = (d) => {
  d.rect(0, 5, 100, 85, { round: true });
  d.line([[0, 25], [100, 25]]);
  for (const x of [10, 19, 28]) d.dot(x, 15, 3);
  d.rect(12, 36, 28, 40, { fill: WHITE, solid: true });
  for (const y of [40, 52, 64, 76]) d.line([[52, y], [88, y]]);
};
const phone = (d) => {
  d.rect(25, 0, 50, 100, { round: true });
  d.rect(30, 14, 40, 68, { fill: WHITE, solid: true });
  d.line([[43, 7], [57, 7]]);
  d.circle(50, 91, 4, { fill: 'transparent' });
};
const externalApi = (d) => {
  d.rect(0, 20, 84, 74, { round: true, dashed: true });
  d.text('{ }', 40, 42, { size: 28 });
  d.arrow([[62, 42], [100, 4]]);
};

// Observability
const metrics = (d) => {
  d.rect(0, 0, 100, 76, { round: true });
  d.rect(8, 8, 84, 60, { fill: WHITE, solid: true });
  d.line([[14, 56], [32, 38], [48, 48], [66, 20], [86, 30]]);
  d.line([[50, 76], [50, 92]]);
  d.line([[28, 94], [72, 94]]);
};
const dashboard = (d) => {
  d.rect(0, 0, 120, 92, { round: true });
  d.rect(8, 8, 50, 36, { fill: WHITE, solid: true });
  d.line([[14, 36], [26, 24], [36, 30], [52, 14]]);
  d.rect(62, 8, 50, 36, { fill: WHITE, solid: true });
  for (const [x, h] of [[72, 14], [84, 24], [96, 18]]) d.line([[x, 38], [x, 38 - h]], { sw: 4 });
  d.rect(8, 50, 104, 34, { fill: WHITE, solid: true });
  d.line([[14, 70], [30, 60], [46, 74], [62, 58], [78, 72], [94, 62], [106, 66]], { curve: true });
};
const logs = (d) => {
  d.poly([[10, 0], [70, 0], [90, 20], [90, 100], [10, 100]]);
  d.poly([[70, 0], [70, 20], [90, 20]], { fill: WHITE, solid: true });
  for (const [y, w] of [[36, 56], [50, 44], [64, 56], [78, 36]]) d.line([[22, y], [22 + w, y]]);
};
const bell = (d) => {
  d.poly([[50, 10], [66, 18], [74, 40], [76, 62], [90, 78], [10, 78], [24, 62], [26, 40], [34, 18]], { curve: true });
  d.circle(50, 6, 4);
  d.circle(50, 86, 8);
};
const tracing = (d) => {
  for (const [x, y, w] of [[0, 8, 100], [10, 30, 56], [20, 52, 24], [50, 52, 30], [70, 74, 26]]) d.rect(x, y, w, 16);
  d.line([[0, 0], [0, 100]], { dashed: true });
};

// ---------------------------------------------------------------------------
// Library contents, in panel order. Technology icons reuse the generic drawing
// for what the product does and carry its name; they are not official logos.
// ---------------------------------------------------------------------------
export const ICONS = [
  ['compute', 'Server', server],
  ['compute', 'Container', container],
  ['compute', 'Function', fn],
  ['compute', 'Worker', worker],
  ['compute', 'Cron Job', cronJob],
  ['compute', 'Microservice', microservice],
  ['compute', 'Cluster', cluster],
  ['data', 'Database', database],
  ['data', 'Cache', cache],
  ['data', 'Object Storage', bucket],
  ['data', 'Search Index', search],
  ['data', 'Data Warehouse', warehouse],
  ['data', 'Key-Value Store', kvTable],
  ['messaging', 'Message Queue', queue],
  ['messaging', 'Event Stream', stream],
  ['messaging', 'Pub/Sub', pubSub],
  ['networking', 'Load Balancer', loadBalancer],
  ['networking', 'API Gateway', apiGateway],
  ['networking', 'CDN', cdn],
  ['networking', 'DNS', dns],
  ['networking', 'Firewall', firewall],
  ['networking', 'Auth Service', lock],
  ['networking', 'Internet', cloud],
  ['networking', 'Boundary', boundary, { label: false }],
  ['actors', 'User', user],
  ['actors', 'Web Client', browser],
  ['actors', 'Mobile Client', phone],
  ['actors', 'External API', externalApi],
  ['observability', 'Metrics', metrics],
  ['observability', 'Logs', logs],
  ['observability', 'Alert', bell],
  ['observability', 'Tracing', tracing],

  // Technologies
  ['compute', 'Docker', container],
  ['compute', 'Kubernetes', cluster],
  ['compute', 'AWS Lambda', fn],
  ['data', 'PostgreSQL', labeledDb('SQL')],
  ['data', 'MySQL', labeledDb('SQL')],
  ['data', 'MongoDB', labeledDb('{ }', 24)],
  ['data', 'Cassandra', ring],
  ['data', 'DynamoDB', kvTable],
  ['data', 'Redis', cache],
  ['data', 'Memcached', cache],
  ['data', 'Elasticsearch', search],
  ['data', 'Amazon S3', bucket],
  ['data', 'Snowflake', warehouse],
  ['data', 'BigQuery', warehouse],
  ['messaging', 'Kafka', kafka],
  ['messaging', 'RabbitMQ', rabbit],
  ['messaging', 'Amazon SQS', queue],
  ['messaging', 'Amazon SNS', pubSub],
  ['networking', 'Nginx', loadBalancer],
  ['observability', 'Prometheus', metrics],
  ['observability', 'Grafana', dashboard],
  ['observability', 'Jaeger', tracing],
];

// Re-group under the icon's own group so it always drags as one unit, even if ungrouped while editing.
const regroup = (name, elements) => {
  const groupId = makeId(`${name}/group`);
  return elements.map((e) => (e.groupIds?.includes(groupId) ? e : { ...e, groupIds: [...(e.groupIds ?? []), groupId] }));
};

export function build() {
  // With a board, the library is exactly the board's frames; the code-drawn ICONS below are only the fallback.
  const fromBoard = boardIcons();
  if (fromBoard.length) return { type: 'excalidrawlib', version: 2, source: 'https://excalidraw.com', libraryItems: fromBoard.map(({ name, elements }) => item(name, regroup(name, elements), searchName(name))) };
  const libraryItems = ICONS.map(([category, name, draw, { label = true } = {}]) => {
    const { d, elements } = makeDrawer(name, PALETTE[category]);
    draw(d);
    if (label) {
      const corners = elements.flatMap((e) =>
        e.points ? e.points.map(([px, py]) => [e.x + px, e.y + py]) : [[e.x, e.y], [e.x + e.width, e.y + e.height]],
      );
      const xs = corners.map((c) => c[0]);
      const bottom = Math.max(...corners.map((c) => c[1]));
      d.text(name, (Math.min(...xs) + Math.max(...xs)) / 2, bottom + 10, { size: 20 });
    }
    return item(name, elements);
  });
  for (const { name: fileName, elements } of handDrawn()) {
    const i = libraryItems.findIndex((it) => slug(it.name) === slug(fileName));
    const name = i >= 0 ? libraryItems[i].name : fileName;
    const grouped = regroup(name, elements);
    if (i >= 0) libraryItems[i] = item(name, grouped);
    else libraryItems.push(item(name, grouped));
  }
  return { type: 'excalidrawlib', version: 2, source: 'https://excalidraw.com', libraryItems };
}

// The id is hashed from the plain name so it stays stable; `label` is the searchable name (see keywords.mjs).
const item = (name, elements, label = name) => ({ id: makeId(`${name}/item`), status: 'published', name: label, created: CREATED, elements });
const searchName = (name) => (KEYWORDS[baseName(name)] ? `${name} | ${KEYWORDS[baseName(name)]}` : name);
// Matches "Pub-Sub.excalidraw" to "Pub/Sub", since "/" can't be in a file name.
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

// LZ-String decompressFromBase64, so we can read the Obsidian Excalidraw plugin's default `compressed-json` block without a dependency.
const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=';
function lzDecode(input) {
  const s = input.replace(/\s/g, '');
  let pos = 0;
  const read = (n) => {
    let v = 0;
    for (let k = 0; k < n; k++, pos++) v |= ((B64.indexOf(s[(pos / 6) | 0]) >> (5 - (pos % 6))) & 1) << k;
    return v;
  };
  const ch = (c) => String.fromCharCode(read(c ? 16 : 8));
  const dict = [0, 1, 2];
  let enlarge = 4, size = 4, bits = 3;
  const grow = () => { if (--enlarge === 0) enlarge = 2 ** bits++; };
  const c0 = read(2);
  if (c0 === 2) return '';
  let w = ch(c0);
  dict[3] = w;
  const out = [w];
  for (;;) {
    if (pos > s.length * 6) throw new Error('truncated compressed-json');
    let c = read(bits);
    if (c < 2) { dict[size++] = ch(c); c = size - 1; grow(); }
    else if (c === 2) return out.join('');
    const entry = dict[c] ?? (c === size ? w + w[0] : assert.fail('bad compressed-json'));
    out.push(entry);
    dict[size++] = w + entry[0];
    grow();
    w = entry;
  }
}

// Reads icons/<Name>.excalidraw (plain JSON) or <Name>.excalidraw.md (Obsidian Excalidraw plugin note, compressed or not).
export function readScene(file, text) {
  if (!file.endsWith('.md')) return JSON.parse(text);
  const m = text.match(/```(compressed-json|json)\s([\s\S]*?)```/);
  if (!m) throw new Error('no ```json or ```compressed-json block found');
  return JSON.parse(m[1] === 'json' ? m[2] : lzDecode(m[2]));
}

// board.excalidraw.md: each frame is one icon, named by the frame's name. Coordinates are stored relative
// to the frame (inside PAD), so moving a frame on the board changes nothing. Unframed elements are ignored.
export const PAD = 20;
// The board is drawn for a dark canvas (white marks, dark knockouts). The library is used on Excalidraw's default
// light canvas, so on a dark board the two ink colours are swapped. Other colours are left alone.
const LIGHT_INK = { '#ffffff': '#1e1e1e', '#181818': '#ffffff' };
const isDark = (hex = '#ffffff') => { const n = parseInt(hex.slice(1), 16); return (0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255 < 0.4; };
function boardIcons() {
  if (!existsSync(BOARD)) return [];
  const scene = readScene(BOARD, readFileSync(BOARD, 'utf8'));
  const live = scene.elements.filter((e) => !e.isDeleted);
  const swap = isDark(scene.appState?.viewBackgroundColor) ? (c) => LIGHT_INK[c] ?? c : (c) => c;
  const seen = new Map();
  return live
    .filter((e) => e.type === 'frame')
    // reading order: rows top to bottom (frames in a row share a top edge, within a 60px band), then left to right
    .sort((a, b) => Math.round(a.y / 60) - Math.round(b.y / 60) || a.x - b.x)
    .map((fr) => {
      let name = fr.name?.trim();
      assert.ok(name, 'board: a frame has no name (the name becomes the icon name)');
      const n = (seen.get(name) ?? 0) + 1; // library item names must be unique
      seen.set(name, n);
      if (n > 1) name = `${name} ${n}`;
      const elements = live
        .filter((e) => e.frameId === fr.id)
        .map((e, i) => ({ ...e, frameId: null, link: e.link ?? null, boundElements: e.boundElements ?? null, groupIds: e.groupIds ?? [], strokeColor: swap(e.strokeColor), backgroundColor: swap(e.backgroundColor), x: r2(e.x - fr.x - PAD), y: r2(e.y - fr.y - PAD), index: fracIndex(i) }));
      assert.ok(elements.length, `board: frame "${name}" is empty`);
      return { name, elements };
    });
}

function handDrawn() {
  const fromBoard = boardIcons();
  const seen = new Set();
  for (const { name } of fromBoard) {
    assert.ok(!seen.has(name), `board: two frames are named "${name}"`);
    seen.add(name);
  }
  if (!existsSync(ICONS_DIR)) return fromBoard;
  return fromBoard.concat(readdirSync(ICONS_DIR)
    .filter((f) => f.endsWith('.excalidraw') || f.endsWith('.excalidraw.md'))
    .sort()
    .map((f) => {
      let scene;
      try {
        scene = readScene(f, readFileSync(join(ICONS_DIR, f), 'utf8'));
      } catch (e) {
        throw new Error(`icons/${f}: cannot read (${e.message})`);
      }
      const elements = (scene.elements ?? []).filter((e) => !e.isDeleted);
      if (!elements.length) throw new Error(`icons/${f}: has no elements`);
      const name = f.replace(/\.excalidraw(\.md)?$/, '');
      if (seen.has(name)) throw new Error(`icons/${f}: duplicate of another file for "${name}"; keep one format`);
      seen.add(name);
      return { name, elements };
    }));
}

// Obsidian Excalidraw plugin note: plain (uncompressed) JSON so diffs stay readable; the plugin accepts both.
export const toNote = (scene) => `---
excalidraw-plugin: parsed
tags: [excalidraw]
---
==⚠  Switch to EXCALIDRAW VIEW in the MORE OPTIONS menu of this document. ⚠==


# Excalidraw Data

## Text Elements
${scene.elements.filter((e) => e.type === 'text').map((e) => `${e.text} ^${e.id}\n`).join('\n')}
%%
## Drawing
\`\`\`json
${JSON.stringify(scene, null, 2)}
\`\`\`
%%
`;

export const serialize = (lib) => JSON.stringify(lib, null, 2) + '\n';

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  mkdirSync(new URL('../dist/', import.meta.url), { recursive: true });
  const lib = build();
  writeFileSync(OUT, serialize(lib));
  console.log(`Wrote ${lib.libraryItems.length} icons to ${OUT}`);
}
