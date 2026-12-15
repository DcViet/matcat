// Kiểm bản dựng trong dist/: liên kết và ảnh hỏng, hreflang, canonical, tiêu đề, mô tả, h1, alt, id trùng.
// Chạy sau khi dựng trang:  node tools/kiem-trang.mjs
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';

const DIST = 'dist';
const SITE = 'https://matcat.blog';
const tep = [];
const di = (d) => {
  for (const x of readdirSync(d, { withFileTypes: true })) {
    const p = join(d, x.name);
    if (x.isDirectory()) di(p);
    else if (p.endsWith('.html')) tep.push(p);
  }
};
di(DIST);

const co = (u) => {
  const p = join(DIST, decodeURIComponent(u.split(/[?#]/)[0]));
  if (!existsSync(p)) return false;
  return statSync(p).isDirectory() ? existsSync(join(p, 'index.html')) : true;
};
const loi = {};
const ghi = (loai, tin) => (loi[loai] ??= []).push(tin);
const tieuDe = new Map();
let soLienKet = 0;

for (const t of tep) {
  const trang = t.slice(DIST.length).replaceAll('\\', '/');
  if (trang.startsWith('/hinh/')) continue; // mô hình 3D là tệp độc lập, có từ trước
  const html = readFileSync(t, 'utf8');
  const than = html.replace(/<script\b[\s\S]*?<\/script>/g, '');
  for (const m of than.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    let u = m[1];
    if (u.startsWith(SITE)) u = u.slice(SITE.length) || '/';
    if (!u.startsWith('/') || u.startsWith('//')) continue;
    soLienKet++;
    if (!co(u)) ghi('lien-ket-hong', `${trang} -> ${u}`);
  }
  for (const m of than.matchAll(/srcset="([^"]+)"/g))
    for (const phan of m[1].split(',')) if (!co(phan.trim().split(' ')[0])) ghi('lien-ket-hong', `${trang} -> ${phan.trim()}`);
  // Neo trong trang
  const ids = [...than.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const trung = ids.filter((x, i) => ids.indexOf(x) !== i);
  if (trung.length) ghi('id-trung', `${trang}: ${[...new Set(trung)].join(', ')}`);
  for (const m of than.matchAll(/href="#([^"]+)"/g)) if (!ids.includes(decodeURIComponent(m[1]))) ghi('neo-hong', `${trang} -> #${m[1]}`);

  const title = html.match(/<title>([^<]*)<\/title>/)?.[1];
  const mo = html.match(/<meta name="description" content="([^"]*)"/)?.[1];
  if (!title) ghi('thieu-title', trang);
  else if (!/noindex/.test(html)) tieuDe.set(title, [...(tieuDe.get(title) ?? []), trang]);
  if (!mo) ghi('thieu-mo-ta', trang);
  const h1 = (than.match(/<h1[\s>]/g) ?? []).length;
  if (h1 !== 1 && trang !== '/404.html') ghi('so-h1', `${trang}: ${h1}`);
  if (/<img(?![^>]*\salt[=\s>])[^>]*>/.test(than.replace(/<dialog[\s\S]*?<\/dialog>/g, ''))) ghi('anh-thieu-alt', trang);
  if (!/<link rel="canonical"/.test(html)) { if (trang !== '/404.html') ghi('thieu-canonical', trang); }
  for (const m of html.matchAll(/hreflang="(vi|en)" href="([^"]+)"/g)) {
    if (!co(m[2].replace(SITE, '') || '/')) ghi('hreflang-hong', `${trang} -> ${m[2]}`);
  }
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      JSON.parse(m[1]);
    } catch {
      ghi('jsonld-hong', trang);
    }
  }
}
for (const [t, ds] of tieuDe) if (ds.length > 1) ghi('title-trung', `${t}: ${ds.join(', ')}`);
for (const f of ['sitemap-index.xml', 'rss.xml', 'en/rss.xml', 'robots.txt', '404.html', 'tim-kiem.json', 'en/search.json'])
  if (!existsSync(join(DIST, f))) ghi('thieu-tep', f);
const sm = readFileSync(join(DIST, 'sitemap-0.xml'), 'utf8');
if (/portfolio|tim-kiem|thu-vien|library|\/search/.test(sm)) ghi('sitemap', 'có trang không nên có');

console.log(`${tep.length} trang, ${soLienKet} liên kết và ảnh nội bộ, ${(sm.match(/<loc>/g) ?? []).length} địa chỉ trong sitemap`);
const loai = Object.keys(loi);
if (!loai.length) console.log('ĐẠT: không thấy lỗi.');
for (const k of loai) console.log(`\n${k} (${loi[k].length})\n  ${[...new Set(loi[k])].slice(0, 8).join('\n  ')}`);
process.exit(loai.length ? 1 : 0);
