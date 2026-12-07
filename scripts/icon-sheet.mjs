// Writes the icon candidates as SVG files (store/icons/<id>-<slug>.svg) and one self-contained sheet
// (store/icons/sheet.html: inline SVG, the current icon as data URIs, no outside requests).
// Candidates only: the shipped icon is still the one scripts/icons.py draws.
//   /usr/bin/node scripts/icon-sheet.mjs
import { writeFileSync, readFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(new URL('.', import.meta.url).pathname, '..');
const out = resolve(root, 'store/icons');
mkdirSync(out, { recursive: true });

const INK = '#1d1d1d', CREAM = '#fff4dc', PAPER = '#f4ebdd', YEL = '#ffd23f', RED = '#e23b2e', CORAL = '#ff6b5b',
  MINT = '#3dbe8b', PURPLE = '#7a4cc2', PINK = '#ff48b0', RISO_GREEN = '#1fa36b', AMBER = '#f2b400';

// Pixel art: rows of characters, one per pixel, on a 16x16 grid scaled to 128.
function pixels(rows, colors) {
  if (rows.length !== 16 || rows.some((r) => r.length !== 16)) throw new Error('pixel grid must be 16x16: ' + rows.map((r) => r.length));
  let s = '';
  rows.forEach((r, y) => {
    for (let x = 0; x < 16;) {
      const c = r[x]; let w = 1;
      while (r[x + w] === c) w++;
      if (colors[c]) s += `<rect x="${x * 8}" y="${y * 8}" width="${w * 8}" height="8" fill="${colors[c]}"/>`;
      x += w;
    }
  });
  return s;
}
function popperRows() {
  // Cone from the bottom-left tip to a mouth at the top-right, confetti flying out.
  const g = [...Array(16)].map(() => [...'................']);
  const inside = (x, y) => { // triangle tip (1,14), mouth (6,5)-(11,10)
    const P = [[1, 14.5], [6, 4.5], [11.5, 10]];
    const s = (a, b, c) => (a[0] - c[0]) * (b[1] - c[1]) - (b[0] - c[0]) * (a[1] - c[1]);
    const p = [x + 0.5, y + 0.5], d1 = s(p, P[0], P[1]), d2 = s(p, P[1], P[2]), d3 = s(p, P[2], P[0]);
    return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
  };
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (inside(x, y)) g[y][x] = (Math.floor((x - y + 20) / 2) % 2) ? 'p' : 'y';
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {   // ink outline
    if (g[y][x] !== '.') continue;
    if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => 'py'.includes(g[y + dy]?.[x + dx] ?? '.'))) g[y][x] = 'k';
  }
  for (const [x, y, c] of [[13, 1, 'r'], [9, 1, 'm'], [14, 5, 'y'], [12, 3, 'g'], [15, 8, 'm'], [11, 0, 'w'], [14, 11, 'r'], [7, 2, 'g'], [15, 3, 'w'], [10, 4, 'y'], [13, 7, 'w']]) g[y][x] = c;
  return g.map((r) => r.join(''));
}

const C = []; // { id, style, name, idea, svg }
const add = (id, style, name, idea, body) => C.push({ id, style, name, idea, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">${body}</svg>` });

// A. Flat geometric
add('A1', 'Flat geometric', 'Jester hat', 'The feed puts on a fool\'s hat.', `
  <circle cx="64" cy="64" r="62" fill="${YEL}"/>
  <path d="M30 88 Q28 56 14 42 Q42 44 56 88 Z" fill="${PURPLE}"/>
  <path d="M98 88 Q100 56 114 42 Q86 44 72 88 Z" fill="${PURPLE}"/>
  <path d="M42 88 Q50 46 64 20 Q78 46 86 88 Z" fill="${RED}"/>
  <rect x="26" y="84" width="76" height="20" rx="6" fill="${INK}"/>
  <circle cx="14" cy="42" r="9" fill="${INK}"/><circle cx="114" cy="42" r="9" fill="${INK}"/><circle cx="64" cy="18" r="9" fill="${INK}"/>`);
add('A2', 'Flat geometric', 'Confetti burst', 'Every post pops into confetti.', `
  <circle cx="64" cy="64" r="62" fill="${PURPLE}"/>
  ${[...Array(12)].map((_, i) => `<rect x="58" y="10" width="12" height="28" rx="6" fill="${[YEL, '#fff', CORAL, MINT][i % 4]}" transform="rotate(${i * 30} 64 64)"/>`).join('')}
  ${[...Array(12)].map((_, i) => `<circle cx="64" cy="30" r="4" fill="#fff" opacity=".8" transform="rotate(${i * 30 + 15} 64 64)"/>`).join('')}
  <circle cx="64" cy="64" r="15" fill="${YEL}"/>`);

// B. Bold mono mark
add('B1', 'Bold mono mark', 'Squiggle bubble', 'A speech bubble that says nothing at all.', `
  <path d="M30 14 H98 A22 22 0 0 1 120 36 V74 A22 22 0 0 1 98 96 H58 L28 120 L34 96 H30 A22 22 0 0 1 8 74 V36 A22 22 0 0 1 30 14 Z" fill="${INK}" stroke="${CREAM}" stroke-width="6" stroke-linejoin="round"/>
  <path d="M26 56 q9 -20 18 0 t18 0 t18 0 t18 0 t8 -6" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round"/>`);
add('B2', 'Bold mono mark', 'Muted megaphone', 'The loud posts, switched off.', `
  <circle cx="64" cy="64" r="62" fill="${RED}"/>
  <path d="M26 50 H42 L88 26 V102 L42 78 H26 Z" fill="#fff" stroke="#fff" stroke-width="8" stroke-linejoin="round"/>
  <rect x="42" y="76" width="14" height="24" rx="4" fill="#fff"/>
  <rect x="92" y="54" width="14" height="20" rx="4" fill="#fff"/>
  <line x1="20" y1="108" x2="108" y2="20" stroke="${RED}" stroke-width="26" stroke-linecap="round"/>
  <line x1="20" y1="108" x2="108" y2="20" stroke="#fff" stroke-width="10" stroke-linecap="round"/>`);

// C. Playful illustrated
add('C1', 'Playful illustrated', 'Rubber chicken', 'The oldest joke in the book, now in your feed.', `
  <circle cx="64" cy="64" r="62" fill="${MINT}"/>
  <path d="M78 74 C86 60 84 46 92 34" fill="none" stroke="${INK}" stroke-width="22" stroke-linecap="round"/>
  <path d="M78 74 C86 60 84 46 92 34" fill="none" stroke="${YEL}" stroke-width="13" stroke-linecap="round"/>
  <ellipse cx="54" cy="82" rx="36" ry="22" transform="rotate(-18 54 82)" fill="${YEL}" stroke="${INK}" stroke-width="5"/>
  <path d="M44 100 L40 118 M60 98 L62 118 M34 118 H46 M56 118 H68" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
  <path d="M84 22 q2 -12 9 -5 q4 -10 9 0 q8 -2 5 8 z" fill="${RED}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
  <circle cx="95" cy="33" r="14" fill="${YEL}" stroke="${INK}" stroke-width="5"/>
  <path d="M107 30 L122 35 L107 40 Z" fill="#ff9f1c" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M92 27 l6 6 m0 -6 l-6 6" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`);
add('C2', 'Playful illustrated', 'Briefcase, clown nose', 'A briefcase with a face, wearing a clown nose.', `
  <circle cx="64" cy="64" r="62" fill="#ffb4a2"/>
  <path d="M48 42 V32 a7 7 0 0 1 7 -7 h18 a7 7 0 0 1 7 7 V42" fill="none" stroke="${INK}" stroke-width="7"/>
  <rect x="16" y="42" width="96" height="64" rx="11" fill="#8b5a2b" stroke="${INK}" stroke-width="6"/>
  <circle cx="44" cy="62" r="10" fill="#fff" stroke="${INK}" stroke-width="4"/><circle cx="46" cy="64" r="4.5" fill="${INK}"/>
  <circle cx="84" cy="62" r="10" fill="#fff" stroke="${INK}" stroke-width="4"/><circle cx="82" cy="64" r="4.5" fill="${INK}"/>
  <circle cx="64" cy="82" r="15" fill="${RED}" stroke="${INK}" stroke-width="4"/>
  <circle cx="59" cy="77" r="4" fill="#fff" opacity=".85"/>`);

// D. Retro print / riso (two inks, slightly off register)
const bowl = 'M12 64 H116 A52 44 0 0 1 12 64 Z';
add('D1', 'Retro print / riso', 'Alphabet soup', 'Letters, in no particular order.', `
  <rect width="128" height="128" rx="16" fill="${PAPER}"/>
  <g style="mix-blend-mode:multiply">
    <path d="${bowl}" fill="${RISO_GREEN}" transform="translate(5 4)"/>
    <path d="${bowl}" fill="${PINK}"/>
    <ellipse cx="64" cy="64" rx="52" ry="10" fill="${AMBER}"/>
  </g>
  <g font-family="Georgia, 'DejaVu Serif', serif" font-weight="700" fill="${INK}">
    <text x="24" y="56" font-size="34" transform="rotate(-14 34 46)">A</text>
    <text x="56" y="50" font-size="38" transform="rotate(10 66 38)">?</text>
    <text x="86" y="58" font-size="32" transform="rotate(-6 96 48)">z</text>
  </g>`);
add('D2', 'Retro print / riso', 'Paper bag in a suit', 'The professional who would rather not be seen.', `
  <rect width="128" height="128" rx="16" fill="${PAPER}"/>
  <g style="mix-blend-mode:multiply">
    <path d="M12 128 C12 102 28 92 64 92 C100 92 116 102 116 128 Z" fill="${PURPLE}"/>
    <path d="M50 92 L64 116 L78 92 Z" fill="#fff"/>
    <path d="M60 96 H68 L71 118 L64 126 L57 118 Z" fill="${PINK}" transform="translate(3 2)"/>
    <path d="M60 96 H68 L71 118 L64 126 L57 118 Z" fill="${RISO_GREEN}" opacity=".7"/>
    <path d="M32 24 l6 -7 l6 7 l6 -7 l6 7 l6 -7 l6 7 l6 -7 l6 7 l6 -7 l6 7 L100 94 H28 Z" fill="${PINK}" transform="translate(4 3)" opacity=".6"/>
    <path d="M32 24 l6 -7 l6 7 l6 -7 l6 7 l6 -7 l6 7 l6 -7 l6 7 l6 -7 l6 7 L100 94 H28 Z" fill="#c9a26b"/>
  </g>
  <ellipse cx="51" cy="52" rx="7" ry="9" fill="${INK}"/><ellipse cx="77" cy="52" rx="7" ry="9" fill="${INK}"/>
  <path d="M50 74 q14 6 28 0" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`);

// E. Pixel
add('E1', 'Pixel', 'Pixel clown', 'An 8-bit clown for your 8-hour feed.', pixels([
  '................',
  '.....kkkkkk.....',
  '...kkwwwwwwkk...',
  'pp.kwwwwwwwwk.pp',
  'ppkwkkwwwwkkwkpp',
  'pkwwkkwwwwkkwwkp',
  'pkwwwwwwwwwwwwkp',
  'pkwwwwrrrrwwwwkp',
  'pkwwwrrrrrrwwwkp',
  'ppkwwrrrrrrwwkpp',
  '..kwwwrrrrwwwk..',
  '..kwrwwwwwwrwk..',
  '...kwrrrrrrwk...',
  '....kkwwwwkk....',
  '......kkkk......',
  '................',
], { k: INK, w: '#fff', r: RED, p: PURPLE }));
add('E2', 'Pixel', 'Pixel party popper', 'Pop. The feed is gone.', pixels(popperRows(), { k: INK, p: PURPLE, y: YEL, r: RED, m: MINT, g: PINK, w: '#fff' }));

// F. Hand-drawn marker
add('F1', 'Hand-drawn marker', 'Scribbled-out post', 'A post, crossed out by hand.', `
  <path d="M20 20 C46 17 80 19 106 16 C109 46 107 80 110 108 C80 111 46 109 18 112 C21 82 17 50 20 20 Z" fill="#fff" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>
  <circle cx="40" cy="40" r="9" fill="none" stroke="${INK}" stroke-width="5"/>
  <path d="M56 36 C68 35 80 37 92 35 M56 47 C64 46 74 48 84 47 M32 64 C52 63 76 65 96 63 M32 77 C52 76 72 78 92 77 M32 90 C46 89 64 91 80 89" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
  <path d="M14 72 C34 36 50 104 70 54 C84 22 96 92 116 52 M20 100 C44 62 60 116 84 70 C96 48 108 84 118 78" fill="none" stroke="${RED}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>`);
add('F2', 'Hand-drawn marker', 'Googly-eyed tie', 'The tie is watching. The tie is not serious.', `
  <path d="M64 4 C98 3 125 30 124 64 C123 98 97 125 63 124 C30 123 4 97 5 63 C6 31 31 5 64 4 Z" fill="${CREAM}" stroke="${INK}" stroke-width="5"/>
  <path d="M53 20 C60 19 68 21 76 19 L71 36 C66 37 61 35 57 36 Z" fill="${RED}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
  <path d="M57 36 C62 37 67 35 71 36 C76 56 80 76 85 96 C78 104 71 110 64 116 C57 109 50 103 43 96 C48 76 52 56 57 36 Z" fill="${RED}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
  <path d="M50 74 L80 60 M46 92 L84 74" stroke="${AMBER}" stroke-width="6" stroke-linecap="round"/>
  <circle cx="49" cy="52" r="15" fill="#fff" stroke="${INK}" stroke-width="5"/><circle cx="53" cy="58" r="7" fill="${INK}"/>
  <circle cx="80" cy="50" r="15" fill="#fff" stroke="${INK}" stroke-width="5"/><circle cx="74" cy="44" r="7" fill="${INK}"/>`);

// G. Stamp
add('G1', 'Rubber stamp', 'NONSENSE stamp', 'Approved: nonsense. Stamped on the feed.', `
  <defs>
    <path id="ring" d="M64 64 m-40 0 a40 40 0 1 1 80 0 a40 40 0 1 1 -80 0"/>
    <mask id="worn"><rect width="128" height="128" fill="#fff"/>
      ${[[30, 40], [88, 30], [100, 84], [44, 98], [70, 60], [22, 76], [60, 20], [96, 56], [52, 74], [80, 104]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${1.5 + (i % 3)}" fill="#000"/>`).join('')}
    </mask>
  </defs>
  <rect width="128" height="128" rx="16" fill="${CREAM}"/>
  <g mask="url(#worn)" transform="rotate(-12 64 64)" fill="none" stroke="#c8102e">
    <circle cx="64" cy="64" r="56" stroke-width="7"/>
    <circle cx="64" cy="64" r="32" stroke-width="3"/>
    <text font-family="'DejaVu Sans', Arial, sans-serif" font-weight="800" font-size="15" letter-spacing="2.4" fill="#c8102e" stroke="none"><textPath href="#ring">NONSENSE • NONSENSE • NONSENSE •</textPath></text>
    <path d="M48 76 Q46 58 40 52 Q54 54 58 76 Z M80 76 Q82 58 88 52 Q74 54 70 76 Z M54 76 Q58 54 64 44 Q70 54 74 76 Z" fill="#c8102e" stroke="none"/>
    <rect x="45" y="74" width="38" height="8" rx="3" fill="#c8102e" stroke="none"/>
  </g>`);

// H. Sticker
add('H1', 'Sticker', '"blah" sticker', 'Everything in the feed, summed up.', `
  <g transform="translate(3 4)" opacity=".25"><path d="M26 18 H102 A18 18 0 0 1 120 36 V76 A18 18 0 0 1 102 94 H60 L32 118 L38 94 H26 A18 18 0 0 1 8 76 V36 A18 18 0 0 1 26 18 Z" fill="${INK}" stroke="${INK}" stroke-width="12" stroke-linejoin="round"/></g>
  <path d="M26 18 H102 A18 18 0 0 1 120 36 V76 A18 18 0 0 1 102 94 H60 L32 118 L38 94 H26 A18 18 0 0 1 8 76 V36 A18 18 0 0 1 26 18 Z" fill="${YEL}" stroke="#fff" stroke-width="12" stroke-linejoin="round" paint-order="stroke"/>
  <text x="64" y="70" text-anchor="middle" font-family="'DejaVu Sans', Arial, sans-serif" font-weight="900" font-size="36" fill="${INK}" transform="rotate(-6 64 58)">blah</text>`);

// Write the SVG sources.
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
for (const c of C) writeFileSync(resolve(out, `${c.id}-${slug(c.name)}.svg`), c.svg + '\n');

// The current icon, as the PNGs that ship (so 16/32/48 look exactly like the toolbar).
const png = (f) => `data:image/png;base64,${readFileSync(resolve(root, f)).toString('base64')}`;
const cur = { 16: png('icons/icon-16.png'), 32: png('icons/icon-32.png'), 48: png('icons/icon-48.png'), 128: png('store/icon-512.png') };
const art = (c, px) => c.id === 'now' ? `<img src="${cur[px <= 16 ? 16 : px <= 32 ? 32 : px <= 48 ? 48 : 128]}" width="${px}" height="${px}" alt="">`
  : c.svg.replace('<svg ', `<svg width="${px}" height="${px}" role="img" aria-label="${c.id}" `).replace(/id="(ring|worn|bub)"/g, `id="$1-${c.id}-${px}"`).replace(/#(ring|worn)\)?"/g, (m, k) => m.replace(k, `${k}-${c.id}-${px}`)).replace(/url\(#worn\)/g, `url(#worn-${c.id}-${px})`);
const current = { id: 'now', style: 'Current', name: 'Amber ?! (current)', idea: 'What ships today. Fine, not great.' };

const card = (c) => `<article class="card${c.id === 'now' ? ' current' : ''}">
  <div class="big">${art(c, 128)}</div>
  <h3><span class="id">${c.id === 'now' ? 'current' : c.id}</span> ${c.name}</h3>
  <p>${c.idea}</p>
  <div class="bars">
    <div class="bar light">${[16, 32, 48].map((px) => `<span>${art(c, px)}<i>${px}</i></span>`).join('')}</div>
    <div class="bar dark">${[16, 32, 48].map((px) => `<span>${art(c, px)}<i>${px}</i></span>`).join('')}</div>
  </div>
</article>`;
const styles = [...new Set(C.map((c) => c.style))];
const toolbar = (cls) => `<div class="toolbar ${cls}"><div class="url"></div>${[current, ...C].map((c) => `<span class="tb" title="${c.id}">${art(c, 16)}<i>${c.id === 'now' ? 'cur' : c.id}</i></span>`).join('')}</div>`;

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>LinkedIn Nonsense: icon candidates</title>
<style>
  * { box-sizing: border-box; }
  body { margin: 0; padding: 28px 24px 60px; font-family: system-ui, -apple-system, "Segoe UI", sans-serif; background: #faf8f4; color: #1d1d1d; }
  h1 { font-size: 24px; margin: 0 0 6px; } .lede { margin: 0 0 22px; color: #555; max-width: 760px; line-height: 1.45; }
  h2 { font-size: 15px; text-transform: uppercase; letter-spacing: .08em; color: #8a5a00; margin: 30px 0 12px; }
  .styles { display: flex; flex-wrap: wrap; gap: 0 28px; }
  .styles section { min-width: 0; max-width: 100%; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, 268px); gap: 16px; }
  @media (max-width: 600px) { .styles section { width: 100%; } .grid { grid-template-columns: 1fr; } }
  .card { background: #fff; border: 1px solid #e4dfd6; border-radius: 12px; padding: 16px; min-width: 0; }
  .card.current { border-style: dashed; }
  .big { display: flex; justify-content: center; padding: 6px 0 10px; }
  h3 { font-size: 16px; margin: 0 0 4px; } .id { display: inline-block; background: #1d1d1d; color: #fff; border-radius: 6px; padding: 1px 7px; font-size: 13px; margin-right: 4px; }
  .card p { margin: 0 0 12px; color: #555; font-size: 13px; line-height: 1.4; }
  .bars { display: grid; gap: 6px; }
  .bar { display: flex; align-items: flex-end; gap: 18px; padding: 10px 12px; border-radius: 8px; }
  .bar span { display: flex; flex-direction: column; align-items: center; gap: 4px; }
  .bar i { font-style: normal; font-size: 10px; opacity: .6; }
  .light { background: #f1f3f4; color: #333; } .dark { background: #202124; color: #ddd; }
  .bar svg, .bar img, .tb svg, .tb img { display: block; }
  .toolbar { display: flex; align-items: center; gap: 12px; padding: 8px 12px; border-radius: 8px; overflow-x: auto; margin-bottom: 8px; }
  .toolbar .url { flex: 0 0 160px; height: 26px; border-radius: 13px; }
  .toolbar.light .url { background: #fff; } .toolbar.dark .url { background: #35363a; }
  .tb { display: flex; flex-direction: column; align-items: center; gap: 3px; flex: none; }
  .tb i { font-style: normal; font-size: 9px; opacity: .6; }
  @media (max-width: 500px) { body { padding: 18px 12px 40px; } .toolbar .url { flex-basis: 60px; } }
</style></head><body>
<h1>LinkedIn Nonsense: icon candidates</h1>
<p class="lede">${C.length} new ideas in ${styles.length} styles, plus the current icon. Each card shows the icon large, then at 16, 32 and 48 px on a light and a dark toolbar. Pick by id. All drawn by hand as SVG; sources sit next to this file.</p>
<h2>At real toolbar size (16 px)</h2>
${toolbar('light')}${toolbar('dark')}
<div class="styles"><section><h2>Current</h2><div class="grid">${card(current)}</div></section>
${styles.map((s) => `<section><h2>${s}</h2><div class="grid">${C.filter((c) => c.style === s).map(card).join('')}</div></section>`).join('\n')}</div>
</body></html>
`;
writeFileSync(resolve(out, 'sheet.html'), html);
console.log(`${C.length} candidates + current -> store/icons/sheet.html`);
