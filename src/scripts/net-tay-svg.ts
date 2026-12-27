// Vài nét vẽ tay cho hình SVG động: nét run nhẹ, kéo quá góc, gạch bóng. Cùng hạt giống thì ra y hệt,
// nên kéo thanh trượt không làm hình rung.
export function boNet(hat: number) {
  let dem = hat;
  const ngau = () => {
    const s = Math.sin(++dem * 12.9898) * 43758.5453;
    return s - Math.floor(s);
  };
  const lech = (bien: number) => (ngau() - 0.5) * 2 * bien;
  const n = (v: number) => v.toFixed(1);
  const net = (d: string, lop: string) => `<path class="${lop}" d="${d}"/>`;

  const doan = (x1: number, y1: number, x2: number, y2: number, bien = 0.9) => {
    const dai = Math.hypot(x2 - x1, y2 - y1) || 1;
    const k = Math.max(1, Math.round(dai / 40));
    const ux = (x2 - x1) / dai;
    const uy = (y2 - y1) / dai;
    let d = `M${n(x1)} ${n(y1)}`;
    for (let i = 1; i <= k; i++) {
      const giua = (i - 0.5) / k;
      const cuoi = i / k;
      const a = lech(bien);
      const b = i === k ? 0 : lech(bien * 0.6);
      d += `Q${n(x1 + (x2 - x1) * giua - uy * a)} ${n(y1 + (y2 - y1) * giua + ux * a)} ${n(x1 + (x2 - x1) * cuoi - uy * b)} ${n(y1 + (y2 - y1) * cuoi + ux * b)}`;
    }
    return d;
  };
  const ke = (x1: number, y1: number, x2: number, y2: number, lop: string) => net(doan(x1, y1, x2, y2), lop);

  // nét gạch 45 độ phủ một chữ nhật, cắt gọn trong chữ nhật đó
  const gach = (x: number, y: number, r: number, c: number, khe: number, lop: string) => {
    let d = '';
    for (let g = khe; g < r + c; g += khe * (0.8 + ngau() * 0.4)) {
      const x1 = x + Math.min(g, r);
      const y1 = y + Math.max(0, g - r);
      const x2 = x + Math.max(0, g - c);
      const y2 = y + Math.min(g, c);
      d += doan(x1, y1, x2, y2, 0.6);
    }
    return net(d, lop);
  };

  // tường bị cắt: gạch chéo, viền đậm kéo quá góc
  const tuong = (x: number, y: number, r: number, c: number) => {
    const q = () => 1 + ngau() * 3;
    return (
      gach(x, y, r, c, 5, 'mh-tuong-gach') +
      ke(x - q(), y, x + r + q(), y, 'mh-tuong') +
      ke(x - q(), y + c, x + r + q(), y + c, 'mh-tuong') +
      ke(x, y - q(), x, y + c + q(), 'mh-tuong') +
      ke(x + r, y - q(), x + r, y + c + q(), 'mh-tuong')
    );
  };

  // đường kín hơi méo quanh một tâm, không lệch quá 2% bán kính để số đo vẫn đúng
  const tronMeo = (cx: number, cy: number, r: number, meo: number) => {
    const so = 14;
    const diem = Array.from({ length: so }, (_, i) => {
      const goc = (i / so) * Math.PI * 2;
      const b = r * (1 + lech(meo));
      return [cx + b * Math.cos(goc), cy + b * Math.sin(goc)];
    });
    let d = `M${n((diem[so - 1][0] + diem[0][0]) / 2)} ${n((diem[so - 1][1] + diem[0][1]) / 2)}`;
    diem.forEach((p, i) => {
      const s = diem[(i + 1) % so];
      d += `Q${n(p[0])} ${n(p[1])} ${n((p[0] + s[0]) / 2)} ${n((p[1] + s[1]) / 2)}`;
    });
    return d + 'Z';
  };

  return {
    ke,
    gach,
    tuong,
    kin: (d: string, lop: string) => net(d, lop),
    vong: (cx: number, cy: number, r: number, lop: string) => net(tronMeo(cx, cy, r, 0.02), lop),
    mang: (cx: number, cy: number, r: number, lop: string) => net(tronMeo(cx, cy, r, 0.14), lop),
    // đường đất: một nét đậm và sỏi chấm phía dưới
    dat: (x1: number, x2: number, y: number) => {
      let soi = '';
      for (let x = x1 + 6; x < x2; x += 9 + ngau() * 9) soi += `M${n(x)} ${n(y + 4 + ngau() * 7)}l${n(1 + ngau() * 2)} ${n(lech(0.8))}`;
      return net(doan(x1, y, x2, y, 0.8), 'mh-dat') + net(soi, 'mh-soi');
    },
  };
}
