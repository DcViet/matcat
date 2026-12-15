// Dữ liệu cá nhân của người đọc, chỉ nằm trong localStorage của trình duyệt đang dùng.
// Khóa bài là đường dẫn của bài (ví dụ /cong-trinh/kimbell-kahn/).
export type Bai = { u: string; t: string; k: string; a?: string };
export type Muc = Bai & { luc: number; pt?: number };
export type Kho = {
  luu: Record<string, Muc>;
  doc: Record<string, Muc>; // bài đã mở, pt = phần trăm xa nhất đã đọc
  theo: Record<string, { ten: string; u: string; luc: number; bai: string[] }>;
};

const KHOA = 'matcat:kho';
const KHOA_TUY = 'matcat:tuy';
const TOI_DA = 60;
export const XONG = 90; // đọc tới 90% thân bài thì coi là đã đọc xong

export function docKho(): Kho {
  try {
    const k = JSON.parse(localStorage.getItem(KHOA) || '{}');
    return { luu: k.luu ?? {}, doc: k.doc ?? {}, theo: k.theo ?? {} };
  } catch {
    return { luu: {}, doc: {}, theo: {} };
  }
}

export function ghiKho(sua: (k: Kho) => void): Kho {
  const k = docKho();
  sua(k);
  const ds = Object.entries(k.doc).sort((a, b) => b[1].luc - a[1].luc);
  if (ds.length > TOI_DA) k.doc = Object.fromEntries(ds.slice(0, TOI_DA));
  try {
    localStorage.setItem(KHOA, JSON.stringify(k));
  } catch {
    // trình duyệt chặn lưu thì thôi, trang vẫn đọc bình thường
  }
  return k;
}

export const xoaKho = () => {
  try {
    localStorage.removeItem(KHOA);
  } catch {}
};

export type Tuy = { co?: number; dem?: boolean };
export function docTuy(): Tuy {
  try {
    return JSON.parse(localStorage.getItem(KHOA_TUY) || '{}');
  } catch {
    return {};
  }
}
export function ghiTuy(t: Tuy) {
  try {
    localStorage.setItem(KHOA_TUY, JSON.stringify({ ...docTuy(), ...t }));
  } catch {}
}
