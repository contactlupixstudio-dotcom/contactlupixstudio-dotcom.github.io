// ../pawcard (GitHub Pages sürümü) dosyalarını www/ içine kopyalar. sw.js Android'de gerekmez.
import { cpSync, rmSync, mkdirSync, copyFileSync } from 'node:fs';
const src = new URL('../../pawcard/', import.meta.url), out = new URL('../www/', import.meta.url);
rmSync(out, { recursive: true, force: true }); mkdirSync(out);
for (const f of ['pawcard.html', 'gizlilik.html', 'manifest.webmanifest']) copyFileSync(new URL(f, src), new URL(f, out));
copyFileSync(new URL('pawcard.html', src), new URL('index.html', out));
cpSync(new URL('icons/', src), new URL('icons/', out), { recursive: true });
console.log('www hazır');
