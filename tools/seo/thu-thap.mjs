// Thu thập bằng chứng SEO từ bản dựng dist/ cho danh sách URL (mặc định: tools/seo/phu-luc-a.csv).
// Chạy sau `npm run build`:  node tools/seo/thu-thap.mjs [danh-sach.csv] [ra.json]
// Chỉ đọc dist/, không gọi mạng. Trạng thái production không suy ra từ đây.
import { readFileSync, readdirSync, existsSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const DIST = 'dist';
const SITE = 'https://matcat.blog';

export function docCsv(duongDan) {
  const [dau, ...dong] = readFileSync(duongDan, 'utf8').trim().split(/\r?\n/);
  const cot = dau.split(',');
  return dong.map((d) => Object.fromEntries(d.split(',').map((v, i) => [cot[i], v])));
}

export function tepCuaUrl(url) {
  let p = url.replace(/^https?:\/\/[^/]+/, '') || '/';
  p = decodeURIComponent(p.split(/[?#]/)[0]);
  const f = join(DIST, p);
  if (p.endsWith('/')) return join(f, 'index.html');
  if (existsSync(f) && statSync(f).isFile()) return f;
  return existsSync(join(f, 'index.html')) ? join(f, 'index.html') : f;
}

export function quetDist() {
  const trang = new Map(); // đường dẫn -> html
  const di = (d) => {
    for (const x of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, x.name);
      if (x.isDirectory()) di(p);
      else if (p.endsWith('.html')) {
        let u = '/' + p.slice(DIST.length + 1).replaceAll('\\', '/').replace(/index\.html$/, '');
        trang.set(u, readFileSync(p, 'utf8'));
      }
    }
  };
  di(DIST);
  return trang;
}

const chuanHoa = (u, goc) => {
  if (u.startsWith(SITE)) u = u.slice(SITE.length) || '/';
  if (!u.startsWith('/') || u.startsWith('//')) return null;
  u = u.split(/[?#]/)[0];
  try { u = decodeURIComponent(u); } catch { /* giữ nguyên */ }
  return u;
};

const loaiNguon = (p) => {
  if (/^(\/en)?\/(nghe-thuat|cong-trinh|bai-viet|art|works|essays|buildings|articles)\/$/.test(p)) return 'danh-sach-khu';
  if (/\/(cam-nang|guides)\//.test(p)) return 'cam-nang';
  if (/\/(chu-de|topics)\//.test(p)) return 'chu-de';
  if (/^(\/en)?\/(nghe-thuat|cong-trinh|bai-viet)\/[^/]+\/$/.test(p)) return 'bai';
  if (p === '/' || p === '/en/') return 'trang-chu';
  return 'khac';
};

export function thuThap(danhSach, trang) {
  // Chỉ mục liên kết đến: đích -> Map(nguồn -> số lần)
  const den = new Map();
  for (const [p, html] of trang) {
    if (p.startsWith('/hinh/')) continue;
    const than = html.replace(/<script\b[\s\S]*?<\/script>/g, '');
    for (const m of than.matchAll(/<a\b[^>]*?\shref="([^"]+)"/g)) {
      const d = chuanHoa(m[1]);
      if (!d || d === p) continue;
      const k = den.get(d) ?? new Map();
      k.set(p, (k.get(p) ?? 0) + 1);
      den.set(d, k);
    }
  }
  const sm = existsSync(join(DIST, 'sitemap-0.xml')) ? readFileSync(join(DIST, 'sitemap-0.xml'), 'utf8') : '';
  const trongSitemap = new Set([...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]));

  return danhSach.map((r) => {
    const url = r.URL;
    const p = chuanHoa(url) ?? '/';
    const laTrang = /^https:\/\/matcat\.blog/.test(url) && !/\.xml$/.test(url);
    const o = { url, duongDan: p };
    if (/\.xml$/.test(url)) {
      const f = join(DIST, p);
      o.loai = 'rss';
      o.coTep = existsSync(f);
      const x = o.coTep ? readFileSync(f, 'utf8') : '';
      o.xmlHopLe = /^<\?xml/.test(x) && /<rss[\s>]/.test(x) && /<\/rss>\s*$/.test(x.trim());
      o.soMuc = (x.match(/<item>/g) ?? []).length;
      o.trongSitemap = trongSitemap.has(url);
      return o;
    }
    if (!laTrang) {
      // http:// hoặc www: chuyển hướng ở máy chủ, không có trong bản dựng
      o.loai = 'bien-the-trang-chu';
      o.coTep = false;
      return o;
    }
    const html = trang.get(p);
    o.loai = 'trang';
    o.coTep = html !== undefined;
    if (!html) return o;
    const than = html.replace(/<script\b[\s\S]*?<\/script>/g, '');
    o.canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1] ?? null;
    o.canonicalDung = o.canonical === url;
    o.lang = html.match(/<html lang="([^"]+)"/)?.[1] ?? null;
    o.robots = html.match(/<meta name="robots" content="([^"]+)"/)?.[1] ?? null;
    o.noindex = /noindex/.test(o.robots ?? '');
    o.refresh = /http-equiv="refresh"/i.test(html);
    o.title = html.match(/<title>([^<]*)<\/title>/)?.[1] ?? null;
    o.moTa = html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? null;
    const h1 = [...than.matchAll(/<h1[\s>][\s\S]*?<\/h1>/g)];
    o.soH1 = h1.length;
    o.h1 = h1[0] ? h1[0][0].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim() : null;
    const hl = {};
    for (const m of html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)) hl[m[1]] = m[2];
    o.hreflang = hl;
    // đối ứng: trang kia phải trỏ ngược lại về trang này
    if (hl.vi && hl.en) {
      const kia = url === hl.vi ? hl.en : hl.vi;
      const htmlKia = trang.get(chuanHoa(kia));
      o.coBanKia = Boolean(htmlKia);
      const hk = {};
      if (htmlKia) for (const m of htmlKia.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)) hk[m[1]] = m[2];
      o.hreflangDoiUng = Boolean(htmlKia) && hk.vi === hl.vi && hk.en === hl.en;
      o.canonicalKiaDung = Boolean(htmlKia) && htmlKia.includes(`<link rel="canonical" href="${kia}"`);
      o.langKia = htmlKia?.match(/<html lang="([^"]+)"/)?.[1] ?? null;
    } else {
      o.coBanKia = false;
    }
    o.trongSitemap = trongSitemap.has(url);
    const nguon = den.get(p) ?? new Map();
    o.lienKetDen = nguon.size;
    const theoLoai = {};
    for (const s of nguon.keys()) theoLoai[loaiNguon(s)] = (theoLoai[loaiNguon(s)] ?? 0) + 1;
    o.nguonTheoLoai = theoLoai;
    o.nguonMau = [...nguon.keys()].slice(0, 6);
    o.lienKetBai = [...nguon.keys()].filter((s) => loaiNguon(s) === 'bai').length;
    return o;
  });
}

if (import.meta.url === `file:///${process.argv[1].replaceAll('\\', '/')}` || process.argv[1]?.endsWith('thu-thap.mjs')) {
  const vao = process.argv[2] ?? 'tools/seo/phu-luc-a.csv';
  const ra = process.argv[3] ?? 'tools/seo/ket-qua.json';
  const kq = thuThap(docCsv(vao), quetDist());
  writeFileSync(ra, JSON.stringify(kq, null, 1));
  console.log(`${kq.length} URL -> ${ra}`);
}
