// Bộ lọc bình luận chạy ngay trên trình duyệt trước khi gửi. Luật Firestore (firestore.rules)
// chặn lại một phần nữa ở phía máy chủ: đường dẫn, email và các từ nặng nhất.
// Muốn thêm từ cần chặn: thêm vào một trong hai danh sách dưới đây.

// Từ giữ nguyên dấu (so khớp cả từ), vì bỏ dấu sẽ trùng với chữ bình thường: "đeo" khác "đéo", "ngủ" khác "ngu".
const TU_CO_DAU = [
  'đéo', 'đụ', 'địt', 'đĩ', 'cặc', 'lồn', 'buồi', 'ngu', 'đần', 'khốn nạn', 'mất dạy', 'óc chó',
  'súc vật', 'rác rưởi', 'đồ ngu', 'thằng ngu', 'con chó', 'chó chết', 'chết đi',
];
// Từ viết tắt và viết lách né dấu, đã bỏ dấu (so khớp cả từ).
const TU_KHONG_DAU = [
  'dm', 'dmm', 'dcm', 'dcmm', 'vcl', 'vl', 'cl', 'clgt', 'cmm', 'dit me', 'du ma', 'dit con me', 'deo biet',
  'fuck', 'fck', 'shit', 'bitch', 'asshole', 'bastard', 'dickhead', 'cunt', 'retard', 'nigger', 'slut', 'whore',
];

const boDau = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D');

const lamPhang = (s: string) => s.toLowerCase().replace(/[\s._\-*]+/g, ' ');
const thoat = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const mau = (ds: string[]) => new RegExp(`(?<![\\p{L}\\p{N}])(?:${ds.map(thoat).join('|')})(?![\\p{L}\\p{N}])`, 'u');
const MAU_CO_DAU = mau(TU_CO_DAU);
const MAU_KHONG_DAU = mau(TU_KHONG_DAU);

// Đường dẫn, email, số điện thoại: chặn để khỏi bị quảng cáo và lừa đảo chèn vào.
const MAU_LIEN_KET =
  /(https?:|www\.|\b[a-z0-9-]+\.(com|net|org|vn|info|xyz|top|club|shop|online|site|link|io|me)\b|@[a-z0-9_.]+|t\.me|zalo\.me|bit\.ly)/i;
const MAU_SO_DIEN_THOAI = /(?:\+?84|0)[\s.\-]?\d{2,3}[\s.\-]?\d{3}[\s.\-]?\d{3,4}/;

export type KetQuaLoc = 'ok' | 'lien-ket' | 'tu-xau' | 'lap-chu';

export function kiemTraBinhLuan(vanBan: string): KetQuaLoc {
  const goc = vanBan.normalize('NFC');
  const phang = lamPhang(goc);
  // "d.i.t m.e" -> "dit me": nối lại các chữ cái đứng lẻ.
  const khongDau = boDau(phang).replace(/(?<![\p{L}\p{N}])(\p{L}) (?=\p{L}(?![\p{L}\p{N}]))/gu, '$1');
  if (MAU_LIEN_KET.test(goc) || MAU_LIEN_KET.test(khongDau) || MAU_SO_DIEN_THOAI.test(goc)) return 'lien-ket';
  if (MAU_CO_DAU.test(phang) || MAU_KHONG_DAU.test(khongDau)) return 'tu-xau';
  // Một chữ lặp quá nhiều ("aaaaaaaaaaaa") hay cả đoạn viết hoa là dấu hiệu phá.
  if (/(.)\1{9,}/u.test(goc)) return 'lap-chu';
  const chuCai = goc.replace(/[^\p{L}]/gu, '');
  if (chuCai.length >= 24 && chuCai === chuCai.toUpperCase() && chuCai !== chuCai.toLowerCase()) return 'lap-chu';
  return 'ok';
}
