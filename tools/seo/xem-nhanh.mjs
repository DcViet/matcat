// In bản tóm tắt từ ket-qua.json: node tools/seo/xem-nhanh.mjs <tep.json>
import { readFileSync } from 'node:fs';
const k = JSON.parse(readFileSync(process.argv[2] ?? 'tools/seo/ket-qua.json', 'utf8'));
for (const o of k) {
  if (o.loai !== 'trang') { console.log(o.loai, o.url, 'tep:', o.coTep, 'xml:', o.xmlHopLe, 'muc:', o.soMuc); continue; }
  const f = [];
  if (!o.coTep) f.push('KHONG-CO-TEP');
  else {
    if (!o.canonicalDung) f.push('canon:' + o.canonical);
    if (o.soH1 !== 1) f.push('h1=' + o.soH1);
    if (o.noindex) f.push('noindex');
    if (!o.trongSitemap) f.push('NGOAI-SITEMAP');
    if (o.coBanKia && !o.hreflangDoiUng) f.push('hreflang-khong-doi-ung');
    if (o.coBanKia && !o.canonicalKiaDung) f.push('canonKia');
    if (!o.coBanKia) f.push('khong-ban-kia');
  }
  console.log(o.url.replace('https://matcat.blog', ''), '| in:', o.lienKetDen, JSON.stringify(o.nguonTheoLoai), 'bai:', o.lienKetBai, f.join(' '));
}
