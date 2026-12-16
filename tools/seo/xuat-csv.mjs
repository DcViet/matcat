// Gộp bằng chứng thành SEO_CHECK.csv (55 dòng duy nhất, giữ nguyên URL, nhóm GSC, ngày thu thập, ưu tiên).
// node tools/seo/xuat-csv.mjs <truoc.json> <sau.json> <song.json> [ra.csv]
//   truoc.json / sau.json: kết quả của tools/seo/thu-thap.mjs trên bản dựng gốc và bản dựng sau sửa
//   song.json: kết quả của tools/seo/kiem-song.mjs (kiểm công khai, chỉ đọc)
import { readFileSync, writeFileSync } from 'node:fs';
import { docCsv } from './thu-thap.mjs';

const [truocTep, sauTep, songTep, ra = 'SEO_CHECK.csv'] = process.argv.slice(2);
const doc = (t) => JSON.parse(readFileSync(t, 'utf8'));
const truoc = new Map(doc(truocTep).map((o) => [o.url, o]));
const sau = new Map(doc(sauTep).map((o) => [o.url, o]));
const song = new Map(doc(songTep).map((o) => [o.url, o]));
const ds = docCsv('tools/seo/phu-luc-a.csv');

// Thay đổi có chủ đích trong nhánh này, theo URL.
const THAY_DOI = {
  'https://matcat.blog/nghe-thuat/': 'Thêm câu mô tả meta riêng cho trang khu Nghệ thuật (VI và EN); câu hiển thị trên trang giữ nguyên.',
  'https://matcat.blog/bai-viet/phong-ngu-chua-bao-nhieu-quanh-giuong/': 'Thêm seoTitle "Khoảng cách giữa giường và tủ quần áo bao nhiêu là đủ? | Mặt Cắt" và metaDescription về hai mặt bằng, giường 1,6 × 2 m, băng keo; H1 và nội dung giữ nguyên.',
  'https://matcat.blog/bai-viet/nha-cho-ca-luc-ve-gia/': 'Thêm một câu liên kết sang bài Phòng ngủ cần chừa bao nhiêu quanh cái giường (mục chỗ ngủ ở tầng trệt).',
  'https://matcat.blog/en/bai-viet/nha-cho-ca-luc-ve-gia/': 'Thêm một câu liên kết sang bản tiếng Anh của bài phòng ngủ (mục chỗ ngủ ở tầng trệt).',
  'https://matcat.blog/cong-trinh/bawa-nha-nhiet-doi-di-xuyen-qua/': 'Thêm seoTitle "Geoffrey Bawa và cách tổ chức hiên, sân trong nhà nhiệt đới" và metaDescription bám ví dụ Lunuganga, nhà De Silva.',
};
const KET_QUA_THEO_DOI = {
  'https://matcat.blog/bai-viet/phong-ngu-chua-bao-nhieu-quanh-giuong/': 'Sau khi triển khai: so title/mô tả mới với CTR và vị trí 28 ngày; theo dõi 1 nhấp bài viết này tại phụ lục A.',
};

const csv = (v) => {
  const s = String(v ?? '');
  return /[",\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s;
};
const NGUON = { 'danh-sach-khu': 'danh sách khu', 'cam-nang': 'cẩm nang', 'chu-de': 'trang chủ đề', bai: 'bài', 'trang-chu': 'trang chủ', khac: 'trang khác' };
const nguonText = (o) =>
  Object.entries(o.nguonTheoLoai ?? {})
    .map(([k, n]) => `${n} ${NGUON[k] ?? k}`)
    .join(', ');

const hang = [];
for (const r of ds) {
  const url = r.URL;
  const a = truoc.get(url);
  const b = sau.get(url);
  const s = song.get(url);
  const chuaIndex = r.GSC;
  let phanLoai = 'Theo dõi';
  let phatHien = '';
  let bangChung = '';
  let moiTruong = '';
  let thayDoi = THAY_DOI[url] ?? 'Không đổi';
  let ketQua = '';
  let viec = '';

  if (a.loai === 'rss') {
    phatHien = 'Nguồn RSS hoạt động, không phải trang để lập chỉ mục.';
    bangChung = `Công khai: HTTP ${s?.status}, ${s?.soMuc} mục, XML hợp lệ=${s?.xmlHopLe}. Build: ${a.soMuc} mục, XML hợp lệ=${a.xmlHopLe}, không nằm trong sitemap.`;
    moiTruong = 'Build cục bộ + HTTP công khai (chỉ đọc)';
    ketQua = `Build sau sửa: ${b.soMuc} mục, XML hợp lệ=${b.xmlHopLe}`;
    viec = 'Giữ RSS hoạt động; không đặt mục tiêu lập chỉ mục.';
  } else if (a.loai === 'bien-the-trang-chu') {
    const chuoi = (s?.buoc ?? []).join(' → ');
    phatHien = 'Biến thể chuyển hướng về trang chủ, đúng thiết kế; không đặt mục tiêu lập chỉ mục.';
    bangChung = `Công khai: ${chuoi}; trang đích canonical=${s?.canonical}, ${s?.soH1} H1.`;
    moiTruong = 'HTTP công khai (chỉ đọc). Chuyển hướng cấu hình ở máy chủ/DNS, không có trong bản dựng nên không kiểm được cục bộ.';
    ketQua = 'Không đổi: một bước 301, không lặp.';
    viec = 'Không cần làm gì thêm.';
  } else {
    const loiB = [];
    if (!b.canonicalDung) loiB.push('canonical sai');
    if (b.soH1 !== 1) loiB.push(`H1=${b.soH1}`);
    if (b.noindex) loiB.push('noindex');
    if (!b.trongSitemap) loiB.push('ngoài sitemap');
    if (b.coBanKia && !(b.hreflangDoiUng && b.canonicalKiaDung)) loiB.push('hreflang không đối ứng');
    const chuaLoi = a.canonicalDung && a.soH1 === 1 && !a.noindex && a.trongSitemap && (!a.coBanKia || (a.hreflangDoiUng && a.canonicalKiaDung));
    const ngu = nguonText(a);
    const hoSo = [];
    if (a.title && a.title.length > 70) hoSo.push(`title dài ${a.title.length} ký tự (có thể bị cắt trên trang kết quả)`);
    if (a.moTa && a.moTa.length < 70) hoSo.push(`mô tả meta ngắn (${a.moTa.length} ký tự)`);
    if (a.lienKetBai <= 2) hoSo.push(`ít liên kết ngữ cảnh từ bài (${a.lienKetBai})`);
    if (chuaLoi) {
      phatHien =
        (/^Discovered/.test(chuaIndex) ? 'Google đã biết URL nhưng chưa tải: chưa thấy lỗi kỹ thuật tái hiện được; việc lập chỉ mục phụ thuộc mức ưu tiên thu thập của Google.' : 'Google đã tải nhưng chưa lập chỉ mục: chưa thấy lỗi kỹ thuật tái hiện được; cần xét chất lượng/độ khác biệt và tín hiệu nội bộ, không phải lỗi cấu hình.') +
        (hoSo.length ? ' Điểm biên tập: ' + hoSo.join('; ') + '.' : '');
    } else {
      phanLoai = 'Lỗi thật';
      phatHien = 'Có lỗi kỹ thuật trong bản dựng: ' + loiB.join(', ');
    }
    if (THAY_DOI[url] && phanLoai === 'Theo dõi') phanLoai = 'Cải tiến biên tập';
    else if (phanLoai === 'Theo dõi' && hoSo.length) phanLoai = 'Theo dõi (có điểm biên tập)';
    bangChung =
      `Build: ${a.coTep ? 'có trang' : 'KHÔNG có trang'}, <html lang="${a.lang}">, canonical tự trỏ=${a.canonicalDung}, ${a.soH1} H1, robots="${a.robots}", ` +
      `trong sitemap=${a.trongSitemap}, hreflang ${a.coBanKia ? 'vi/en đối ứng=' + a.hreflangDoiUng : 'không có bản kia'}, ${a.lienKetDen} trang liên kết đến (${ngu}). ` +
      `Công khai: HTTP ${s?.status}${s?.buoc?.length > 1 ? ' qua chuyển hướng' : ' không chuyển hướng'}, canonical=${s?.canonical === url ? 'tự trỏ' : s?.canonical}, ` +
      `X-Robots-Tag=${s?.xRobots ?? 'không có'}, ${s?.soH1} H1, title trùng bản dựng=${s?.title === a.title}.`;
    moiTruong = 'Build cục bộ (dist) + HTTP công khai 16/12/2026 (chỉ đọc). Trạng thái lập chỉ mục: chưa xác minh, không có quyền Search Console/URL Inspection.';
    const delta = b.lienKetDen - a.lienKetDen;
    ketQua =
      `Build sau sửa: ${b.lienKetDen} trang liên kết đến (${delta >= 0 ? '+' : ''}${delta}); title ${b.title === a.title ? 'không đổi' : '→ "' + b.title + '"'}; ` +
      `mô tả ${b.moTa === a.moTa ? 'không đổi' : '→ ' + (b.moTa?.length ?? 0) + ' ký tự'}; ` +
      (loiB.length ? 'LỖI: ' + loiB.join(', ') : 'không phát sinh lỗi.');
    viec = KET_QUA_THEO_DOI[url] ?? (/^Discovered/.test(chuaIndex) ? 'Sau triển khai và gửi lại sitemap bởi chủ trang: xem sau 28 ngày URL đã chuyển sang Crawled/Indexed chưa (URL Inspection).' : 'Xem lại trạng thái lập chỉ mục sau 28 ngày; không gửi lại hàng loạt, không noindex/gộp/xóa.');
  }
  hang.push([url, r.GSC, r['Last crawled'], r['Ưu tiên'], phanLoai, phatHien, bangChung, moiTruong, thayDoi, ketQua, viec]);
}
const dau = ['URL', 'Nhóm GSC', 'Ngày thu thập (Last crawled)', 'Ưu tiên', 'Phân loại bổ sung', 'Phát hiện', 'Bằng chứng', 'Môi trường kiểm', 'Thay đổi', 'Kết quả sau sửa', 'Việc cần kiểm tra lại'];
writeFileSync(ra, '﻿' + [dau, ...hang].map((h) => h.map(csv).join(',')).join('\r\n') + '\r\n');
const dem = {};
for (const h of hang) dem[h[4]] = (dem[h[4]] ?? 0) + 1;
console.log(`${hang.length} dòng, ${new Set(hang.map((h) => h[0])).size} URL duy nhất ->`, ra, dem);
