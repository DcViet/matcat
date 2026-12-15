// Hình học của mô hình "Cửa sổ và góc nhìn" (mét). Tách riêng để kiểm thử được (tools/kiem-mo-hinh.mjs).
export type VaoGocNhin = { nguoi: number; ngoi: boolean; d: number; bau: number; cua: number; xa: number; cay: number };

// Chiều cao mắt ước theo chiều cao người: đứng khoảng 0,936 lần; ngồi ghế mặt cao 0,45 m cộng khoảng 0,44 lần.
export const caoMat = (nguoi: number, ngoi: boolean) => (ngoi ? 0.45 + 0.44 * nguoi : 0.936 * nguoi);

export function tinhGocNhin({ nguoi, ngoi, d, bau, cua, xa, cay }: VaoGocNhin) {
  const mat = caoMat(nguoi, ngoi);
  const dau = bau + cua;
  const k = (d + xa) / d; // tam giác đồng dạng: khoảng cách tới cây / khoảng cách tới cửa
  const duoi = mat + (bau - mat) * k; // cao độ tia qua bậu cửa khi tới mặt phẳng cây
  const tren = mat + (dau - mat) * k; // cao độ tia qua mép trên ô cửa
  const tu = Math.max(0, duoi);
  const toi = Math.min(cay, tren);
  const phan = Math.max(0, toi - tu) / cay;
  const goc = ((Math.atan2(dau - mat, d) - Math.atan2(bau - mat, d)) * 180) / Math.PI;
  return { mat, duoi, tren, tu, toi, phan, goc };
}
