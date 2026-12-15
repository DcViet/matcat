// Kiểm hình học của mô hình "Cửa sổ và góc nhìn". Chạy: node --experimental-strip-types tools/kiem-mo-hinh.mjs
import assert from 'node:assert/strict';
import { tinhGocNhin, caoMat } from '../src/scripts/goc-nhin.ts';

const gan = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} khác ${b}`);
const co = { nguoi: 1.6, ngoi: false, d: 2, bau: 0.8, cua: 1.4, xa: 2, cay: 10 };
const kq = tinhGocNhin(co);
// Cây xa gấp đôi cửa: mỗi tia lệch khỏi tầm mắt gấp đôi ở mặt phẳng cây.
gan(kq.mat, 0.936 * 1.6);
gan(kq.duoi, kq.mat + 2 * (0.8 - kq.mat));
gan(kq.tren, kq.mat + 2 * (2.2 - kq.mat));
gan(kq.phan, (kq.tren - Math.max(0, kq.duoi)) / 10);
// Đứng gần cửa hơn thì góc nhìn rộng hơn và thấy nhiều hơn.
assert.ok(tinhGocNhin({ ...co, d: 1 }).goc > kq.goc);
assert.ok(tinhGocNhin({ ...co, d: 1 }).phan > kq.phan);
// Bậu rất thấp: tia dưới chạm đất, phần thấy bắt đầu từ 0.
gan(tinhGocNhin({ ...co, bau: 0 }).tu, 0);
// Cây thấp hơn tia dưới: không thấy gì, không ra số âm.
gan(tinhGocNhin({ ...co, bau: 1.6, cua: 0.3, cay: 1 }).phan, 0);
assert.ok(caoMat(1.6, true) < caoMat(1.6, false));
console.log('ĐẠT: hình học mô hình cửa sổ.');
