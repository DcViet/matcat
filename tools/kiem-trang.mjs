// Kiểm bản dựng trong dist/: liên kết và ảnh hỏng, hreflang, canonical, tiêu đề, mô tả, h1, alt, id trùng.
// Chạy sau khi dựng trang:  node tools/kiem-trang.mjs
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';

const DIST = process.env.MATCAT_DIST ?? 'dist';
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
const banHreflang = new Map(); // địa chỉ đầy đủ của trang -> { vi, en } khai trong trang đó
const trangHtml = new Map(); // đường dẫn -> { refresh, noindex }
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
  else {
    // Canonical phải là địa chỉ của chính trang này (tự canonical), đúng ngôn ngữ, không rơi vào bản tiếng kia.
    const diaChiTrang = SITE + trang.replace(/index\.html$/, '');
    const canon = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
    if (canon !== diaChiTrang) ghi('canonical-sai', `${trang}: canonical ${canon} (mong đợi ${diaChiTrang})`);
  }
  trangHtml.set(SITE + trang.replace(/index\.html$/, ''), { refresh: /http-equiv="refresh"/i.test(html), noindex: /<meta name="robots" content="[^"]*noindex/.test(html) });
  {
    const hl = Object.fromEntries([...html.matchAll(/<link rel="alternate" hreflang="(vi|en)" href="([^"]+)"/g)].map((m) => [m[1], m[2]]));
    if (hl.vi || hl.en) {
      const diaChiTrang = SITE + trang.replace(/index\.html$/, '');
      banHreflang.set(diaChiTrang, hl);
      const ngonNgu = html.match(/<html lang="([^"]+)"/)?.[1];
      if (hl.vi !== diaChiTrang && hl.en !== diaChiTrang) ghi('hreflang-thieu-chinh-no', trang);
      else if ((hl.vi === diaChiTrang ? 'vi' : 'en') !== ngonNgu) ghi('lang-khong-khop-hreflang', `${trang}: <html lang="${ngonNgu}">`);
    }
  }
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
// hreflang phải đối ứng: trang kia tồn tại và khai đúng cặp vi/en như trang này.
for (const [dc, hl] of banHreflang) {
  const kia = dc === hl.vi ? hl.en : hl.vi;
  const hk = banHreflang.get(kia);
  if (!hk) ghi('hreflang-khong-doi-ung', `${dc} -> ${kia} không khai hreflang`);
  else if (hk.vi !== hl.vi || hk.en !== hl.en) ghi('hreflang-khong-doi-ung', `${dc} khai (${hl.vi}, ${hl.en}) nhưng ${kia} khai (${hk.vi}, ${hk.en})`);
}
for (const [t, ds] of tieuDe) if (ds.length > 1) ghi('title-trung', `${t}: ${ds.join(', ')}`);
for (const f of ['sitemap-index.xml', 'rss.xml', 'en/rss.xml', 'robots.txt', '404.html', 'tim-kiem.json', 'en/search.json'])
  if (!existsSync(join(DIST, f))) ghi('thieu-tep', f);
const sm = readFileSync(join(DIST, 'sitemap-0.xml'), 'utf8');
// Sitemap chỉ chứa trang thật: có tệp, không chuyển hướng, không noindex.
for (const m of sm.matchAll(/<loc>([^<]+)<\/loc>/g)) {
  const p = trangHtml.get(m[1]);
  if (!p) ghi('sitemap-url-khong-co-trang', m[1]);
  else if (p.refresh) ghi('sitemap-chua-url-chuyen-huong', m[1]);
  else if (p.noindex) ghi('sitemap-chua-url-noindex', m[1]);
}
// Không có chỗ nào trong bản dựng trỏ tới /sitemap.xml (nguồn chính là /sitemap-index.xml).
for (const t of tep) if (/\/sitemap\.xml(?![\w-])/.test(readFileSync(t, 'utf8').replace(/<script\b[\s\S]*?<\/script>/g, ''))) ghi('tham-chieu-sitemap-xml', t);
if (!/sitemap-index\.xml/.test(readFileSync(join(DIST, 'robots.txt'), 'utf8'))) ghi('robots', 'robots.txt không khai sitemap-index.xml');
if (/portfolio|tim-kiem|thu-vien|library|\/search/.test(sm)) ghi('sitemap', 'có trang không nên có');

console.log(`${tep.length} trang, ${soLienKet} liên kết và ảnh nội bộ, ${(sm.match(/<loc>/g) ?? []).length} địa chỉ trong sitemap`);
const loai = Object.keys(loi);
if (!loai.length) console.log('ĐẠT: không thấy lỗi.');
for (const k of loai) console.log(`\n${k} (${loi[k].length})\n  ${[...new Set(loi[k])].slice(0, 8).join('\n  ')}`);
process.exit(loai.length ? 1 : 0);
