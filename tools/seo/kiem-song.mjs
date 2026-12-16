// Kiểm công khai (chỉ đọc, GET/HEAD) từng URL trong danh sách: mã HTTP, URL cuối, X-Robots-Tag, canonical, robots meta, H1, hreflang.
// node tools/seo/kiem-song.mjs [danh-sach.csv] [ra.json]
import { writeFileSync } from 'node:fs';
import { docCsv } from './thu-thap.mjs';

const vao = process.argv[2] ?? 'tools/seo/phu-luc-a.csv';
const ra = process.argv[3] ?? 'tools/seo/ket-qua-song.json';
const kq = [];
for (const r of docCsv(vao)) {
  const o = { url: r.URL, buoc: [] };
  try {
    let u = r.URL;
    let res;
    for (let i = 0; i < 6; i++) {
      res = await fetch(u, { redirect: 'manual', headers: { 'user-agent': 'matcat-seo-check/1.0' } });
      o.buoc.push(`${res.status} ${u}`);
      const to = res.headers.get('location');
      if (res.status >= 300 && res.status < 400 && to) u = new URL(to, u).href;
      else break;
    }
    o.status = res.status;
    o.urlCuoi = u;
    o.xRobots = res.headers.get('x-robots-tag');
    o.contentType = res.headers.get('content-type');
    const t = await res.text();
    if (/html/.test(o.contentType ?? '')) {
      o.canonical = t.match(/<link rel="canonical" href="([^"]+)"/)?.[1] ?? null;
      o.robots = t.match(/<meta name="robots" content="([^"]+)"/)?.[1] ?? null;
      o.soH1 = (t.replace(/<script\b[\s\S]*?<\/script>/g, '').match(/<h1[\s>]/g) ?? []).length;
      o.title = t.match(/<title>([^<]*)<\/title>/)?.[1] ?? null;
      o.moTa = t.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? null;
      o.hreflang = Object.fromEntries([...t.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map((m) => [m[1], m[2]]));
    } else {
      o.xmlHopLe = /^<\?xml/.test(t) && /<rss[\s>]/.test(t);
      o.soMuc = (t.match(/<item>/g) ?? []).length;
    }
  } catch (e) {
    o.loi = String(e.message ?? e);
  }
  kq.push(o);
  await new Promise((r) => setTimeout(r, 250));
}
writeFileSync(ra, JSON.stringify(kq, null, 1));
console.log(`${kq.length} URL -> ${ra}`);
