// Hồi quy nhanh cho các trang có nhấp (phụ lục B): so bản công khai (trước) với bản dựng (sau),
// kiểm dữ liệu có cấu trúc, ảnh chia sẻ, alt ảnh, kích thước ảnh. node tools/seo/hoi-quy.mjs <song-b.json> <sau-b.json>
import { readFileSync, existsSync } from 'node:fs';
import { tepCuaUrl } from './thu-thap.mjs';
const [songT, sauT] = process.argv.slice(2);
const song = new Map(JSON.parse(readFileSync(songT, 'utf8')).map((o) => [o.url, o]));
const sau = JSON.parse(readFileSync(sauT, 'utf8'));
let loi = 0;
for (const a of sau) {
  const s = song.get(a.url);
  const f = tepCuaUrl(a.url);
  const html = existsSync(f) ? readFileSync(f, 'utf8') : '';
  const than = html.replace(/<script\b[\s\S]*?<\/script>/g, '');
  const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => { try { return JSON.parse(m[1]); } catch { return { '@type': 'LOI-JSON' }; } });
  const kieu = ld.flatMap((d) => (Array.isArray(d['@graph']) ? d['@graph'] : [d])).map((d) => d['@type']);
  const og = html.match(/<meta property="og:image" content="([^"]+)"/)?.[1];
  const anhKhongAlt = (than.match(/<img\b(?![^>]*\salt=)[^>]*>/g) ?? []).length;
  const anhKhongKichThuoc = (than.match(/<img\b(?![^>]*\swidth=)[^>]*>/g) ?? []).length;
  const kq = [];
  const doi = (ten, x, y) => { if (x !== y) kq.push(`${ten}: công khai "${x}" → sau "${y}"`); };
  doi('canonical', s?.canonical, a.canonical);
  doi('số H1', s?.soH1, a.soH1);
  doi('hreflang', JSON.stringify(s?.hreflang), JSON.stringify(a.hreflang));
  if (s?.title !== a.title) kq.push(`title: "${s?.title}" → "${a.title}"`);
  if (s?.moTa !== a.moTa) kq.push(`mô tả: ${s?.moTa?.length} → ${a.moTa?.length} ký tự`);
  const baiThat = /\/(bai-viet|cong-trinh|nghe-thuat)\/[^/]+\/$/.test(a.url);
  if (baiThat && !kieu.includes('BreadcrumbList')) { kq.push('THIẾU BreadcrumbList'); loi++; }
  if (baiThat && !kieu.includes('BlogPosting') && !kieu.includes('Article')) { kq.push('THIẾU Article/BlogPosting'); loi++; }
  if (kieu.includes('LOI-JSON')) { kq.push('JSON-LD hỏng'); loi++; }
  if (!og) { kq.push(a.url.includes('/hinh/') ? 'không có og:image (trang mô hình độc lập, không bắt buộc)' : 'THIẾU og:image'); if (!a.url.includes('/hinh/')) loi++; }
  if (anhKhongAlt) { kq.push(`${anhKhongAlt} ảnh thiếu alt`); loi++; }
  console.log(`${a.url.replace('https://matcat.blog', '')}\n   JSON-LD: ${kieu.join(', ') || 'không'} | og:image=${og ? 'có' : 'không'} | ảnh thiếu alt=${anhKhongAlt}, thiếu width/height=${anhKhongKichThuoc}\n   Khác công khai: ${kq.length ? kq.join('; ') : 'không đổi'}`);
}
process.exit(loi ? 1 : 0);
