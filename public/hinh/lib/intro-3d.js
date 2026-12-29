// Màn đi dạo 3D của trang chủ: cuộn để dựng nhà, rồi đi dạo quanh, xẻ mặt cắt, đọc bảng bài viết.
// Đoạn cuộn: mặt đứng nhìn ngang → mặt bằng nhìn từ trên → hạ xuống con đê, đứng sau lưng người đi.
// Mái, ô sáng, cột, tường, kính, đồ đạc nằm trong mo-hinh.json (đơn vị mét, sàn = 0).
// Cao độ: trần +3,60; mặt mái +3,73; tường lau 2,70; mực lũ cực hạn -2,59. Cảnh quan vẽ giản lược.
import * as T from './three.r170.min.js';

const muot = (v) => v * v * (3 - 2 * v);
const kep = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
// số ngẫu nhiên có hạt giống: lần nào mở cũng ra đúng cảnh đó
let hat = 7;
const ngau = () => {
  const s = Math.sin(++hat * 12.9898) * 43758.5453;
  return s - Math.floor(s);
};
const trong = (a, b) => a + (b - a) * ngau();

export async function dung(canvas, duongThuVien, tienDo, baiViet = []) {
  const dl = await (await fetch(duongThuVien + 'mo-hinh.json')).json();
  tienDo(45);
  // khoảng cách từ một điểm mặt bằng tới ô sáng gần nhất trên mái (0 nếu nằm trong ô)
  const gioiSang = (u, v) => dl.lo.reduce((gan, q) => {
    let trongO = false;
    let d = Infinity;
    q.forEach(([au, av], i) => {
      const [bu, bv] = q[(i + 1) % q.length];
      if (av > v !== bv > v && u < ((bu - au) * (v - av)) / (bv - av) + au) trongO = !trongO;
      const du = bu - au;
      const dv = bv - av;
      const t = Math.max(0, Math.min(1, ((u - au) * du + (v - av) * dv) / (du * du + dv * dv || 1)));
      d = Math.min(d, Math.hypot(u - au - du * t, v - av - dv * t));
    });
    return Math.min(gan, trongO ? 0 : d);
  }, Infinity);
  // cắt một dải tường hay kính thành từng tấm khoảng 1,5 m, giữ lại những đoạn liền không dính ô sáng
  const boKinhDuoiOSang = (q) => {
    let dai = 0;
    let goc = [1, 0];
    q.forEach((a, i) => {
      const b = q[(i + 1) % q.length];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (l > dai) [dai, goc] = [l, [(b[0] - a[0]) / l, (b[1] - a[1]) / l]];
    });
    if (goc[0] + goc[1] < 0) goc = [-goc[0], -goc[1]];
    const doc = q.map(([u, v]) => u * goc[0] + v * goc[1]);
    const ngang = q.map(([u, v]) => -u * goc[1] + v * goc[0]);
    const [s0, s1, n0, n1] = [Math.min(...doc), Math.max(...doc), Math.min(...ngang), Math.max(...ngang)];
    const diem = (d, n) => [d * goc[0] - n * goc[1], d * goc[1] + n * goc[0]];
    const so = Math.max(1, Math.round((s1 - s0) / 1.5));
    const rong = (s1 - s0) / so;
    const giu = Array.from({ length: so }, (_, i) => [0, 0.25, 0.5, 0.75, 1].every((k) => gioiSang(...diem(s0 + (i + k) * rong, (n0 + n1) / 2)) > 0.8));
    const doan_ = [];
    for (let i = 0; i < so; i++) {
      if (!giu[i]) continue;
      let j = i;
      while (j + 1 < so && giu[j + 1]) j++;
      doan_.push([diem(s0 + i * rong, n0), diem(s0 + (j + 1) * rong, n0), diem(s0 + (j + 1) * rong, n1), diem(s0 + i * rong, n1)]);
      i = j;
    }
    return doan_;
  };
  dl.kinh = dl.kinh.flatMap(boKinhDuoiOSang);
  const daiKinhTren = dl.tuong.flatMap(boKinhDuoiOSang); // dải kính trên đầu tường lau
  // bớt bàn ghế cho thoáng (số thứ tự trong mo-hinh.json)
  const boGhe = new Set([1, 2, 5, 6, 7, 8, 11, 12, 14, 15, 18, 20, 28, 30]);
  const boBan = new Set([0, 1, 2, 3, 4, 8, 9, 10, 19, 20, 21]);
  dl.do = dl.do.filter((_, i) => !boGhe.has(i));
  dl.tron = dl.tron.filter((_, i) => !boBan.has(i));
  try {
    await document.fonts.load("64px 'Patrick Hand'");
  } catch {}

  const nho = Math.min(innerWidth, innerHeight) < 700;
  const may = new T.WebGLRenderer({ canvas, antialias: true, alpha: true }); // nền trong để chữ lớn nằm sau nhà
  may.setPixelRatio(Math.min(2, Math.max(devicePixelRatio, 1.5))); // nét mảnh cần dựng dư điểm ảnh
  may.shadowMap.enabled = true;
  may.shadowMap.type = T.PCFSoftShadowMap;

  const canh = new T.Scene();
  // bản vẽ mực trên giấy: cảnh chỉ có trắng, xám và đen; lọc nét ở cuối biến xám thành nét gạch
  const GIAY = '#f7f4ed';
  const MUC_DEN = '#1d1b17';
  const NEN_GIAY = new T.Color(GIAY);
  const NEN_TUYET = new T.Color('#dddbd4');
  const mauNen = NEN_GIAY.clone();
  canh.fog = new T.Fog(new T.Color('#ffffff'), 110, 300);
  const mayQuay = new T.PerspectiveCamera(45, 1, 0.3, 500);

  const anhSangTroi = new T.HemisphereLight('#ffffff', '#c4c4c4', 1.65);
  const nang = new T.DirectionalLight('#ffffff', 1.7);
  nang.position.set(10, 45, 34);
  nang.target.position.set(36, 0, -2);
  nang.castShadow = true;
  nang.shadow.mapSize.setScalar(nho ? 1024 : 2048);
  Object.assign(nang.shadow.camera, { left: -55, right: 55, top: 30, bottom: -30, near: 5, far: 130 });
  nang.shadow.bias = -0.0006;
  nang.shadow.normalBias = 0.04;
  canh.add(anhSangTroi, nang, nang.target);

  // ---------- vật liệu và hàm dựng ----------
  const chat = (mau, them = {}) => new T.MeshLambertMaterial({ color: mau, ...them });
  const MUC = new T.LineBasicMaterial({ color: '#000000' });
  const den = () => new T.MeshBasicMaterial({ color: '#000000' });
  const vien = (luoi, goc = 30) => {
    luoi.add(new T.LineSegments(new T.EdgesGeometry(luoi.geometry, goc), MUC));
    return luoi;
  };
  const bong = (l, do_ = true, nhan = true) => {
    l.castShadow = do_;
    l.receiveShadow = nhan;
    return l;
  };
  const hinhPhang = (ds) => new T.Shape(ds.map((p) => new T.Vector2(p[0], p[1])));
  // đùn một đa giác mặt bằng (u, v) lên cao: X = u, Z = -v, Y từ y0 tới y0 + cao
  const dun = (ds, y0, cao, vatLieu, lo = []) => {
    const h = hinhPhang(ds);
    lo.forEach((l) => h.holes.push(new T.Path(l.map((p) => new T.Vector2(p[0], p[1])))));
    const g = new T.ExtrudeGeometry(h, { depth: cao, bevelEnabled: false, curveSegments: 4 });
    g.rotateX(-Math.PI / 2);
    g.translate(0, y0, 0);
    return new T.Mesh(g, vatLieu);
  };
  const hop = (r, c, s, vatLieu, x, y, z) => {
    const l = new T.Mesh(new T.BoxGeometry(r, c, s), vatLieu);
    l.position.set(x, y, z);
    return l;
  };
  const anhVe = (rong, cao, ve, lap) => {
    const c = document.createElement('canvas');
    c.width = rong;
    c.height = cao;
    ve(c.getContext('2d'), rong, cao);
    const a = new T.CanvasTexture(c);
    a.colorSpace = T.SRGBColorSpace;
    if (lap) a.wrapS = a.wrapT = T.RepeatWrapping;
    return a;
  };

  // ---------- địa hình: con đê, bãi sông, đường đê, công viên ----------
  // mặt cắt ngang (v, y); v âm là phía sông, v dương là phía thành phố
  const X0 = -560;
  const X1 = 170;
  const MAT_CAT = [
    [-700, -3], [-312, -3], [-292, -8.5], [-70, -8.5], [-27, -7.2], [-24, -5.0], [-14, -4.5], [-3, -0.86], [-1.5, -0.86], [-1.5, -0.3],
    [6, -0.3], [6.4, -0.91], [12, -0.91], [20, -3.8], [90, -4.0],
  ];
  const CO_CHAM = new Set([0, 4, 5, 6, 9, 12, 13]); // đoạn nào là bãi cỏ thì chấm mực
  const netRo = may.capabilities.getMaxAnisotropy();
  const matDi = []; // các mặt bấm vào để đi tới
  const vanDat = anhVe(256, 256, (c) => {
    c.fillStyle = '#ffffff';
    c.fillRect(0, 0, 256, 256);
    c.fillStyle = '#000000';
    for (let i = 0; i < 120; i++) {
      c.beginPath();
      c.arc(ngau() * 256, ngau() * 256, trong(0.55, 1.15), 0, Math.PI * 2);
      c.fill();
    }
  }, true);
  vanDat.anisotropy = netRo;
  for (let i = 0; i < MAT_CAT.length - 1; i++) {
    const [v1, y1] = MAT_CAT[i];
    const [v2, y2] = MAT_CAT[i + 1];
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute([X0, y1, -v1, X1, y1, -v1, X1, y2, -v2, X0, y2, -v2], 3));
    g.setAttribute('uv', new T.Float32BufferAttribute([X0 / 5, v1 / 5, X1 / 5, v1 / 5, X1 / 5, v2 / 5, X0 / 5, v2 / 5], 2));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    g.computeVertexNormals();
    const dat_ = bong(new T.Mesh(g, chat('#ffffff', { side: T.DoubleSide, map: CO_CHAM.has(i) ? vanDat : null })), false, true);
    matDi.push(dat_);
    canh.add(dat_);
  }
  const yDat = (v) => {
    for (let i = 0; i < MAT_CAT.length - 1; i++) {
      const [v1, y1] = MAT_CAT[i];
      const [v2, y2] = MAT_CAT[i + 1];
      if (v >= v1 && v <= v2) return y1 + ((y2 - y1) * (v - v1)) / (v2 - v1 || 1);
    }
    return -4;
  };
  const vachDuong = den();
  for (let x = X0 + 4; x < X1; x += 6) canh.add(hop(2.4, 0.02, 0.14, vachDuong, x, -0.89, -9.2));

  // ---------- sông ----------
  // nước vẽ kiểu màu nước: nhiều lớp loang xanh nhạt chồng nhau, mép loang đậm hơn, chừa vài vệt giấy trắng
  const vanNuoc = anhVe(1024, 1024, (c, r, h) => {
    c.fillStyle = '#d3e8ee';
    c.fillRect(0, 0, r, h);
    // vẽ lặp qua mép để tấm ghép liền nhau
    const lap = (ve_) => [-r, 0, r].forEach((dx) => [-h, 0, h].forEach((dy) => {
      c.save();
      c.translate(dx, dy);
      ve_();
      c.restore();
    }));
    for (let i = 0; i < 90; i++) {
      const x = trong(0, r);
      const y = trong(0, h);
      const rx = trong(70, 250);
      const ry = rx * trong(0.22, 0.5);
      const mau = ['150,195,214', '170,210,222', '126,176,200', '238,248,250'][Math.floor(ngau() * 4)];
      const ds = Array.from({ length: 12 }, (_, k) => {
        const a = (k / 12) * Math.PI * 2;
        const l = 1 + trong(-0.28, 0.28);
        return [x + Math.cos(a) * rx * l, y + Math.sin(a) * ry * l];
      });
      lap(() => {
        c.beginPath();
        c.moveTo((ds[11][0] + ds[0][0]) / 2, (ds[11][1] + ds[0][1]) / 2);
        ds.forEach(([px, py], k) => {
          const [qx, qy] = ds[(k + 1) % 12];
          c.quadraticCurveTo(px, py, (px + qx) / 2, (py + qy) / 2);
        });
        c.fillStyle = `rgba(${mau},0.2)`;
        c.fill();
        c.strokeStyle = `rgba(${mau},0.34)`;
        c.lineWidth = 3;
        c.stroke();
      });
    }
    c.lineCap = 'round';
    for (let i = 0; i < 70; i++) {
      const x = trong(0, r);
      const y = trong(0, h);
      const d = trong(30, 150);
      const sang = i < 40;
      lap(() => {
        c.beginPath();
        c.moveTo(x, y);
        c.quadraticCurveTo(x + d / 2, y + trong(-3, 3), x + d, y);
        c.strokeStyle = sang ? 'rgba(255,255,255,0.75)' : 'rgba(88,142,170,0.45)';
        c.lineWidth = sang ? 6 : 3;
        c.stroke();
      });
    }
  }, true);
  vanNuoc.anisotropy = netRo;
  vanNuoc.repeat.set(16, 6);
  // alpha 0,25: bước lọc nét giữ nguyên màu
  const chatNuoc = (them) => {
    const m = new T.MeshBasicMaterial({ side: T.DoubleSide, toneMapped: false, ...them });
    m.onBeforeCompile = (sd) => {
      sd.fragmentShader = sd.fragmentShader.replace('#include <opaque_fragment>', '#include <opaque_fragment>\ngl_FragColor.a = 0.25;');
    };
    m.customProgramCacheKey = () => 'matcat-nuoc';
    return m;
  };
  const vanRieng = (x, y) => {
    const a = vanNuoc.clone();
    a.repeat.set(x, y);
    return a;
  };
  const NUOC_THUONG = -6.4;
  const NUOC_LU = -2.59;
  // mép nước đúng chỗ đất cắt mực nước: kéo dài vào dưới bãi thì mặt cắt lộ một đường kẻ
  const V_MEP = -25.9;
  const nuoc = new T.Mesh(new T.PlaneGeometry(X1 - X0, 302 + V_MEP), chatNuoc({ map: vanNuoc }));
  nuoc.rotation.x = -Math.PI / 2;
  nuoc.position.set((X0 + X1) / 2, NUOC_THUONG, (302 - V_MEP) / 2);
  canh.add(nuoc);

  // ---------- cây cỏ ----------
  const gieo = (hinhHoc, vatLieu, so, dat, do_ = false) => {
    const m = new T.InstancedMesh(hinhHoc, vatLieu, so);
    const o = new T.Object3D();
    const mau = new T.Color();
    for (let i = 0; i < so; i++) {
      const k = dat(i, o);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      if (k) m.setColorAt(i, mau.set(k));
    }
    m.castShadow = do_;
    canh.add(m);
    return m;
  };
  const chonMau = (ds) => ds[Math.floor(ngau() * ds.length)];
  // ---------- chất liệu chung cho ngoài trời: tuyết phủ, đung đưa theo gió, khoét phần cây che người ----------
  const gio = { value: 0 };
  const nhat = { value: new T.Vector2(20, 120) }; // nét cỏ nhạt dần từ khoảng cách nào tới khoảng cách nào
  const phuTuyet = { value: 0 };
  const xaNguoi = { value: 0 };
  const suaVat = (vat, { phu = 0.86, tren = 1, dua = 0, thoang = 0 } = {}) => {
    vat.userData.daSua = true;
    vat.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, { uTuyet: phuTuyet, uPhu: { value: phu }, uTren: { value: tren }, uGio: gio, uDua: { value: dua }, uThoang: { value: thoang }, uXa: xaNguoi });
      s.vertexShader = 'uniform float uGio;\nuniform float uDua;\nvarying float vLen;\nvarying vec3 vXem;\n' + s.vertexShader
        .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
          vec3 phap_ = objectNormal;
          #ifdef USE_INSTANCING
            phap_ = mat3(instanceMatrix) * phap_;
          #endif
          vLen = normalize(mat3(modelMatrix) * phap_).y;`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          #ifdef USE_INSTANCING
            transformed.x += sin(uGio * 1.4 + instanceMatrix[3].x * 0.9 + instanceMatrix[3].z * 0.7) * uDua * abs(position.y);
            transformed.z += cos(uGio * 1.1 + instanceMatrix[3].x * 0.5) * uDua * 0.6 * abs(position.y);
          #endif`)
        .replace('#include <project_vertex>', '#include <project_vertex>\nvXem = mvPosition.xyz;');
      s.fragmentShader = 'uniform float uTuyet;\nuniform float uPhu;\nuniform float uTren;\nuniform float uThoang;\nuniform float uXa;\nvarying float vLen;\nvarying vec3 vXem;\n' + s.fragmentShader
        .replace('void main() {', 'void main() {\nif (uThoang > 0.5 && -vXem.z < uXa - 0.6 && length(vXem.xy) < 2.4) discard;')
        .replace('#include <color_fragment>', '#include <color_fragment>\nfloat sang_ = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11));\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.86, 0.91, 1.0) * min(1.14, 0.54 + 1.4 * sang_), uTuyet * uPhu * mix(1.0, smoothstep(0.35, 0.8, vLen), uTren));');
    };
    vat.customProgramCacheKey = () => 'matcat-ngoai-troi';
    return vat;
  };

  // nét mực cho lá, cành rủ, cỏ, hoa: ruột trắng để che được nhau, viền đen
  const net = (c, w) => {
    c.lineWidth = w;
    c.strokeStyle = '#000000';
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.stroke();
  };
  const la_ = (c, x, y, a, b, goc, w) => {
    c.beginPath();
    c.ellipse(x, y, a, b, goc, 0, Math.PI * 2);
    c.fillStyle = '#ffffff';
    c.fill();
    net(c, w);
  };
  const cong_ = (c, x1, y1, x2, y2, lech, w) => {
    c.beginPath();
    c.moveTo(x1, y1);
    c.quadraticCurveTo((x1 + x2) / 2 + lech, (y1 + y2) / 2, x2, y2);
    net(c, w);
  };
  // cây diễn hoạ theo mẫu: thân mảnh, cành vẽ nét, tán là một mảng phẳng, nét viền in lệch khỏi mảng
  // vẽ trên khung 1024 x 1280, gốc cây ở giữa mép dưới
  function veCayDienHoa(c, kieu, ngau) {
    const trong = (a, b) => a + (b - a) * ngau();
    const MUC_ = '#1c1c1c';
    c.lineCap = 'round';
    c.lineJoin = 'round';

    // đường kín trơn qua các điểm
    const duong = (p) => {
      const n = p.length;
      c.beginPath();
      c.moveTo(p[0][0], p[0][1]);
      for (let i = 0; i < n; i++) {
        const [a, b, d, e] = [p[(i + n - 1) % n], p[i], p[(i + 1) % n], p[(i + 2) % n]];
        c.bezierCurveTo(b[0] + (d[0] - a[0]) / 6, b[1] + (d[1] - a[1]) / 6, d[0] - (e[0] - b[0]) / 6, d[1] - (e[1] - b[1]) / 6, d[0], d[1]);
      }
      c.closePath();
    };
    const mang = (cx, cy, rx, ry, so = 10, lech = 0.1) => {
      const g0 = trong(0, 6.28);
      return Array.from({ length: so }, (_, i) => {
        const a = g0 + (i / so) * Math.PI * 2;
        const s = 1 + trong(-lech, lech);
        return [cx + Math.cos(a) * rx * s, cy + Math.sin(a) * ry * s];
      });
    };
    const doi = (p, dx, dy) => p.map(([x, y]) => [x + dx, y + dy]);
    const to = (p, nen) => {
      duong(p);
      c.fillStyle = nen;
      c.fill();
    };
    const ke = (p, w) => {
      duong(p);
      c.strokeStyle = MUC_;
      c.lineWidth = w;
      c.stroke();
    };
    // nét run nhẹ theo đường cong bậc hai
    const net = (x1, y1, mx, my, x2, y2, w) => {
      c.beginPath();
      c.moveTo(x1, y1);
      c.quadraticCurveTo(mx, my, x2, y2);
      c.strokeStyle = MUC_;
      c.lineWidth = w;
      c.stroke();
    };
    const than = (dinh, goc = 30) => {
      const x = 512 + trong(-12, 12);
      c.beginPath();
      c.moveTo(512 - goc / 2, 1278);
      c.quadraticCurveTo(505, (1278 + dinh) / 2, x - 3, dinh);
      c.lineTo(x + 3, dinh);
      c.quadraticCurveTo(523, (1278 + dinh) / 2, 512 + goc / 2, 1278);
      c.closePath();
      c.fillStyle = MUC_;
      c.fill();
      return x;
    };
    // cành toả hình quạt từ thân, mỗi cành thêm một nhánh con
    const canhQuat = (y0, y1, rong, so = 6, cham = false) => {
      for (let i = 0; i < so; i++) {
        const t = (i + 0.3) / so;
        const ben = i % 2 ? 1 : -1;
        const y = y0 + (y1 - y0) * t;
        const l = rong * (1 - t * 0.45) * trong(0.8, 1.05);
        const x2 = 512 + ben * l * 0.78;
        const y2 = y - l * trong(0.62, 0.95);
        const mx = 512 + ben * l * 0.5;
        const my = y - l * 0.14;
        net(512, y, mx, my, x2, y2, 6);
        // nhánh con dựng lên
        const nx = (512 + 2 * mx + x2) / 4;
        const ny = (y + 2 * my + y2) / 4;
        net(nx, ny, nx + ben * 6, ny - l * 0.24, nx + ben * l * 0.08, ny - l * 0.46, 3.6);
        net(x2, y2, x2 + ben * l * 0.16, y2 - l * 0.12, x2 + ben * l * 0.2, y2 - l * 0.34, 3);
        if (cham) {
          [[x2 + ben * l * 0.2, y2 - l * 0.34], [nx + ben * l * 0.08, ny - l * 0.46]].forEach(([px, py]) => {
            c.beginPath();
            c.arc(px, py, 9, 0, 6.283);
            c.fillStyle = MUC_;
            c.fill();
          });
        }
      }
    };
    const laRoi = (cx, cy, rx, ry, so, dai) => {
      c.fillStyle = '#555555';
      for (let i = 0; i < so; i++) {
        const a = ngau() * 6.283;
        const r = Math.sqrt(ngau());
        c.beginPath();
        c.ellipse(cx + Math.cos(a) * r * rx, cy + Math.sin(a) * r * ry, dai, dai * 0.42, trong(-1.2, 1.2), 0, 6.283);
        c.fill();
      }
    };
    // một tán: nền giấy, mảng xám in lệch, bóng ở góc dưới, nét viền, gạch bóng
    const tan = (p, cx, cy, rx, ry, xam = '#d6d6d6') => {
      const khoi = doi(p, -ry * 0.07, ry * 0.045);
      const vien = doi(p, ry * 0.065, -ry * 0.04);
      to(vien, '#ffffff');
      to(khoi, xam);
      c.save();
      duong(khoi);
      c.clip();
      to(mang(cx - rx * 0.42, cy + ry * 0.5, rx * 0.75, ry * 0.55, 9, 0.18), '#bdbdbd');
      for (let k = -rx; k < rx * 0.15; k += 30) net(cx + k, cy + ry * 1.15, cx + k + ry * 0.16, cy + ry * 0.9, cx + k + ry * 0.32, cy + ry * trong(0.6, 0.72), 3);
      c.restore();
      ke(vien, 5);
    };

    const trong_ = {
      // tên: [rx, ry, tâm y, dáng]
      tron: [300, 290, 440, () => mang(512, 440, 300, 290, 10, 0.06)],
      may: [360, 300, 470, () => mang(512, 470, 360, 300, 11, 0.2)],
      giot: [270, 410, 500, () => [[512, 90], [650, 300], [778, 560], [724, 800], [512, 900], [300, 790], [246, 560], [380, 290]].map(([x, y]) => [x + trong(-14, 14), y + trong(-14, 14)])],
      vuong: [310, 260, 420, () => [[330, 160], [694, 166], [822, 260], [818, 580], [690, 680], [334, 676], [204, 580], [208, 256]].map(([x, y]) => [x + trong(-12, 12), y + trong(-12, 12)])],
      tru: [150, 430, 520, () => [[428, 100], [600, 104], [660, 230], [664, 830], [596, 944], [430, 940], [362, 826], [366, 226]].map(([x, y]) => [x + trong(-10, 10), y + trong(-10, 10)])],
    }[kieu];

    if (trong_) {
      const [rx, ry, cy, dang] = trong_;
      tan(dang(), 512, cy, rx, ry);
      than(cy - ry * 0.55);
      canhQuat(cy + ry * 0.82, cy - ry * 0.3, rx * (kieu === 'tru' ? 0.85 : 0.72), kieu === 'tru' ? 5 : 6);
      if (kieu !== 'tru') laRoi(512, cy - ry * 0.2, rx * 0.7, ry * 0.6, 16, 13);
      return;
    }
    if (kieu === 'kho' || kieu === 'la') {
      // cành trần, hoặc điểm lá rời
      than(330, 32);
      canhQuat(940, 420, 390, 8, kieu === 'kho');
      net(512, 350, 520, 260, 500, 190, 4);
      if (kieu === 'la') laRoi(512, 470, 360, 320, 260, 14);
      return;
    }
    if (kieu === 'tang') {
      // tán tầng dẹt
      than(330, 26);
      [[552, 300, 340, 105], [330, 590, 180, 66], [712, 700, 150, 56]].forEach(([x, y, rx, ry], i) => {
        if (i) net(512, y + 110, (512 + x) / 2, y + 90, x, y + ry * 0.5, 7);
        tan(mang(x, y, rx, ry, 9, 0.16), x, y, rx, ry * 1.2, '#cccccc');
      });
      return;
    }
    // mảng loang: không viền, cuống mảnh, dùng cho rặng cây xa
    const thap = kieu === 'mang2';
    const cy = thap ? 560 : 460;
    const rx = thap ? 380 : 280;
    const ry = thap ? 300 : 380;
    to(mang(512, cy, rx, ry, 8, 0.2), '#d2d2d2');
    to(mang(512 - rx * 0.2, cy + ry * 0.2, rx * 0.55, ry * 0.55, 7, 0.28), '#c0c0c0');
    to(mang(512 + rx * 0.22, cy - ry * 0.25, rx * 0.42, ry * 0.4, 7, 0.28), '#e4e4e4');
    net(512, 1278, 522, (1278 + cy) / 2, 512, cy + ry * 0.2, 12);
  }
  const daVe = {};
  const vanCay = (kieu) => daVe[kieu] || (daVe[kieu] = anhVe(nho ? 512 : 768, nho ? 640 : 960, (c) => {
    c.scale((nho ? 512 : 768) / 1024, (nho ? 640 : 960) / 1280);
    veCayDienHoa(c, kieu, ngau);
  }));

  // tấm vẽ: ghi alpha 0,5 để bước lọc nét giữ nguyên nét vẽ, không tự gạch bóng lên đó
  const vatVe = (anh, { dua = 0, thoang = 0, quay = true, cat = 0.45, dam = 1.6 } = {}) => {
    const v = new T.MeshBasicMaterial({ map: anh, alphaTest: cat, side: T.DoubleSide });
    v.onBeforeCompile = (sd) => {
      Object.assign(sd.uniforms, { uGio: gio, uDua: { value: dua }, uThoang: { value: thoang }, uXa: xaNguoi, uNhat: nhat, uMo: { value: quay ? 0.3 : 0 }, uDam: { value: dam } });
      sd.vertexShader = 'uniform float uGio;\nuniform float uDua;\nvarying vec3 vXem;\n' + sd.vertexShader.replace(
        '#include <project_vertex>',
        quay
          ? `vec4 tam_ = modelViewMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
            vec3 len_ = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
            if (abs(len_.z) > 0.8) len_ = vec3(0.0, 1.0, 0.0);
            vec3 phai_ = normalize(cross(len_, vec3(0.0, 0.0, 1.0)));
            float dua_ = sin(uGio * 1.3 + instanceMatrix[3].x * 0.9 + instanceMatrix[3].z) * uDua * position.y * position.y;
            vec4 mvPosition = vec4(tam_.xyz + phai_ * (position.x + dua_) * length(instanceMatrix[0].xyz) + len_ * position.y * length(instanceMatrix[1].xyz), 1.0);
            gl_Position = projectionMatrix * mvPosition;
            vXem = mvPosition.xyz;`
          : `vec4 mvPosition = vec4(transformed, 1.0);
            mvPosition = instanceMatrix * mvPosition;
            mvPosition.x += sin(uGio * 1.4 + instanceMatrix[3].x * 0.9) * uDua * abs(position.y);
            mvPosition = modelViewMatrix * mvPosition;
            gl_Position = projectionMatrix * mvPosition;
            vXem = mvPosition.xyz;`,
      );
      sd.fragmentShader = 'uniform float uThoang;\nuniform float uXa;\nuniform vec2 uNhat;\nuniform float uMo;\nuniform float uDam;\nvarying vec3 vXem;\n' + sd.fragmentShader
        .replace('void main() {', 'void main() {\nif (uThoang > 0.5 && -vXem.z < uXa - 0.6 && length(vXem.xy) < 2.4) discard;')
        .replace('#include <map_fragment>', 'diffuseColor *= texture2D(map, vMapUv, -0.9);')
        .replace('#include <opaque_fragment>', '#include <opaque_fragment>\ngl_FragColor.rgb = pow(max(gl_FragColor.rgb, vec3(0.0)), vec3(uDam));\ngl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(1.0), smoothstep(uNhat.x, uNhat.y, -vXem.z) * uMo);\ngl_FragColor.a = 0.5;');
    };
    v.customProgramCacheKey = () => (quay ? 'matcat-ve-quay' : 'matcat-ve');
    return v;
  };

  const tamDung = new T.PlaneGeometry(1, 1); // tấm đứng cho cây vẽ nét
  tamDung.translate(0, 0.5, 0);

  // bụi và cỏ diễn hoạ, cùng nét với cây: mảng phẳng, viền lệch, vài nét cỏ gọn
  // vẽ trên khung 1024 x 640, gốc ở giữa mép dưới
  function veBuiDienHoa(c, kieu, ngau) {
    const trong = (a, b) => a + (b - a) * ngau();
    const MUC_ = '#1c1c1c';
    c.lineCap = 'round';
    c.lineJoin = 'round';
    const duong = (p) => {
      const n = p.length;
      c.beginPath();
      c.moveTo(p[0][0], p[0][1]);
      for (let i = 0; i < n; i++) {
        const [a, b, d, e] = [p[(i + n - 1) % n], p[i], p[(i + 1) % n], p[(i + 2) % n]];
        c.bezierCurveTo(b[0] + (d[0] - a[0]) / 6, b[1] + (d[1] - a[1]) / 6, d[0] - (e[0] - b[0]) / 6, d[1] - (e[1] - b[1]) / 6, d[0], d[1]);
      }
      c.closePath();
    };
    const mang = (cx, cy, rx, ry, so = 10, lech = 0.12) => {
      const g0 = trong(0, 6.28);
      return Array.from({ length: so }, (_, i) => {
        const a = g0 + (i / so) * Math.PI * 2;
        const s = 1 + trong(-lech, lech);
        return [cx + Math.cos(a) * rx * s, Math.min(636, cy + Math.sin(a) * ry * s)];
      });
    };
    const to = (p, nen) => {
      duong(p);
      c.fillStyle = nen;
      c.fill();
    };
    const net = (x1, y1, mx, my, x2, y2, w) => {
      c.beginPath();
      c.moveTo(x1, y1);
      c.quadraticCurveTo(mx, my, x2, y2);
      c.strokeStyle = MUC_;
      c.lineWidth = w;
      c.stroke();
    };
    // một tán bụi: mảng xám in lệch khỏi nét viền, gạch bóng ở góc dưới
    const tan = (cx, cy, rx, ry, xam) => {
      const p = mang(cx, cy, rx, ry, 9, 0.14);
      const khoi = p.map(([x, y]) => [x - rx * 0.09, y + ry * 0.04]);
      const vien = p.map(([x, y]) => [x + rx * 0.07, y - ry * 0.07]);
      to(vien, '#ffffff');
      to(khoi, xam);
      c.save();
      duong(khoi);
      c.clip();
      for (let k = -rx; k < 0; k += 34) net(cx + k, cy + ry * 1.15, cx + k + 22, cy + ry * 0.82, cx + k + 46, cy + ry * trong(0.42, 0.6), 3.5);
      c.restore();
      duong(vien);
      c.strokeStyle = MUC_;
      c.lineWidth = 5.5;
      c.stroke();
    };
    // lá cỏ: nét đặc thon dần, vươn lên rồi ngả đầu
    const la = (x, cao, nga, w) => {
      const x2 = x + nga;
      const y2 = 640 - cao;
      const mx = x + nga * 0.18;
      const my = 640 - cao * 0.95;
      c.beginPath();
      c.moveTo(x - w / 2, 640);
      c.quadraticCurveTo(mx - w / 3, my, x2, y2);
      c.quadraticCurveTo(mx + w / 3, my + 6, x + w / 2, 640);
      c.closePath();
      c.fillStyle = '#7c7c7c';
      c.fill();
    };

    if (kieu === 'bui' || kieu === 'bui2' || kieu === 'loang') {
      // tán nâng cao, thân cành mảnh lộ bên dưới, vài lá cỏ ở gốc
      const canh_ = (x, den, y) => net(x, 640, x + (den - x) * 0.25, (640 + y) / 2, den, y, 7);
      if (kieu === 'bui') {
        tan(512, 270, 330, 215, '#d9d9d9');
        [-230, -110, 0, 120, 240].forEach((d) => canh_(512 + d * 0.12, 512 + d, trong(170, 330)));
        c.fillStyle = '#4a4a4a';
        for (let i = 0; i < 30; i++) {
          c.beginPath();
          c.ellipse(512 + trong(-260, 260), trong(120, 380), 17, 7, trong(-1.2, 1.2), 0, 6.283);
          c.fill();
        }
      } else if (kieu === 'bui2') {
        [[300, 330], [700, 350], [520, 220]].forEach(([x, y]) => canh_(512 + (x - 512) * 0.1, x, y));
        tan(310, 320, 210, 150, '#cfcfcf');
        tan(720, 340, 200, 135, '#dedede');
        tan(530, 200, 190, 155, '#e6e6e6');
        [[300, 330], [700, 350], [520, 220]].forEach(([x, y]) => {
          for (let j = -1; j <= 1; j++) net(x, y + 60, x + j * 20, y, x + j * 70, y - 80, 4);
        });
      } else {
        to(mang(470, 290, 360, 200, 8, 0.2), '#dadada');
        to(mang(650, 340, 230, 150, 7, 0.24), '#c8c8c8');
        to(mang(350, 370, 170, 120, 7, 0.24), '#e6e6e6');
        [-190, -60, 70, 200].forEach((d) => canh_(512 + d * 0.1, 512 + d, trong(200, 340)));
        for (let i = 0; i < 12; i++) {
          const x = 512 + trong(-240, 240);
          const y = trong(180, 390);
          net(x, y + 50, x, y, x + trong(-50, 50), y - trong(10, 60), 3.5);
        }
      }
      for (let i = 0; i < 11; i++) {
        const t = trong(-1, 1);
        la(512 + t * 130, trong(90, 240), t * 210, trong(11, 17));
      }
      return;
    }
    if (kieu === 'co' || kieu === 'co2') {
      // khóm cỏ xoè quạt
      const so = kieu === 'co' ? 15 : 11;
      for (let i = 0; i < so; i++) {
        const t = (i / (so - 1)) * 2 - 1;
        la(512 + t * 110 + trong(-20, 20), trong(330, 590) * (1 - Math.abs(t) * 0.3), t * trong(180, 380) + trong(-60, 60), trong(11, 17));
      }
      if (kieu === 'co2') {
        // vài bông lau phất theo gió
        for (let i = 0; i < 3; i++) {
          const x = 512 + (i - 1) * 90 + trong(-30, 30);
          const x2 = x + trong(10, 120);
          const y2 = trong(50, 150);
          net(x, 640, x + 6, 330, x2, y2, 7);
          c.fillStyle = MUC_;
          for (let j = 0; j < 9; j++) {
            c.beginPath();
            c.ellipse(x2 + j * 9, y2 + j * 4 + (j % 2) * 16 - 8, 24 - j * 1.4, 6, 0.55, 0, 6.283);
            c.fill();
          }
        }
      }
      return;
    }
    // hoa: cuống mảnh, đầu hoa là chấm tròn và vòng tròn
    for (let i = 0; i < 9; i++) {
      const t = (i / 8) * 2 - 1;
      const x2 = 512 + t * 300 + trong(-40, 40);
      const y2 = trong(120, 380);
      net(512 + t * 60, 640, 512 + t * 90, (640 + y2) / 2, x2, y2, 6);
      c.beginPath();
      c.arc(x2, y2, trong(26, 38), 0, 6.283);
      c.fillStyle = i % 2 ? '#ffffff' : '#8c8c8c';
      c.fill();
      c.strokeStyle = MUC_;
      c.lineWidth = 6;
      c.stroke();
    }
    for (let i = 0; i < 9; i++) {
      const t = trong(-1, 1);
      la(512 + t * 120, trong(150, 300), t * 190, 18);
    }
  }
  // mỗi dáng một tấm vẽ; trồng thành cụm, chừa giấy trống giữa các cụm
  const khom = { bui: [], bui2: [], loang: [], co: [], co2: [], hoa: [] };
  const trongKhom = (kieu, u, v, rong, cao) => khom[kieu].push([u, v, rong, cao]);
  const satMayQuay = (u, v) => Math.hypot(u - 64, v + 24) < 10 || Math.hypot(u - 88, v + 22) < 10; // chỗ đứng chụp bìa
  for (let i = 0; i < (nho ? 170 : 300); i++) {
    const u = ngau() < 0.7 ? trong(-55, 135) : trong(-285, -55);
    const v = trong(-22.5, -5.5);
    if (satMayQuay(u, v)) continue;
    if (ngau() < 0.55) trongKhom(chonMau(['bui', 'bui2', 'loang']), u, v, trong(1.6, 3), trong(1.3, 2.2));
    for (let k = 2 + Math.floor(ngau() * 3); k > 0; k--) trongKhom(ngau() < 0.35 ? 'co2' : 'co', u + trong(-1.8, 1.8), v + trong(-1, 1), trong(0.9, 1.5), trong(0.8, 1.45));
    if (ngau() < 0.22) trongKhom('hoa', u + trong(-1.5, 1.5), v + trong(-0.8, 0.8), trong(0.7, 1), trong(0.6, 0.85));
  }
  // cỏ thấp ở lề đê và trong công viên, ít hoa dọc hai mép đỉnh đê
  for (let i = 0; i < (nho ? 110 : 200); i++) {
    const k = ngau();
    const v = k < 0.14 ? trong(-4.6, -3.1) : k < 0.24 ? trong(5.0, 6.3) : trong(12.2, 34);
    trongKhom('co', k < 0.24 ? trong(-30, 110) : trong(-90, 140), v, trong(0.5, 0.85), trong(0.35, 0.6));
  }
  for (let i = 0; i < (nho ? 50 : 90); i++) trongKhom('hoa', trong(-30, 110), ngau() < 0.5 ? trong(-1.4, -0.8) : trong(5.15, 5.85), trong(0.35, 0.55), trong(0.3, 0.5));
  const [rongTam, caoTam] = nho ? [384, 240] : [512, 320];
  Object.entries(khom).forEach(([kieu, ds]) => {
    const anh = anhVe(rongTam, caoTam, (c) => {
      c.scale(rongTam / 1024, caoTam / 640);
      veBuiDienHoa(c, kieu, ngau);
    });
    gieo(tamDung, vatVe(anh, { dua: 0.02, thoang: 1, cat: 0.3, dam: 1.1 }), ds.length, (i, o) => {
      const [u, v, rong, cao] = ds[i];
      o.position.set(u, (v > -1.5 && v < 6 ? -0.3 : yDat(v)) - 0.03, -v);
      o.scale.set(rong * (ngau() < 0.5 ? -1 : 1), cao, 1);
    });
  });

  // đá bờ nước
  gieo(new T.DodecahedronGeometry(0.55, 0), suaVat(chat('#ffffff', { flatShading: true }), { phu: 0.9 }), 500, (i, o) => {
    const v = trong(-25.4, -23);
    o.position.set(trong(-300, 150), yDat(v), -v);
    o.rotation.set(ngau() * 3, ngau() * 3, 0);
    o.scale.set(trong(0.5, 1.3), trong(0.3, 0.7), trong(0.5, 1.2));
  });

  // ---------- cây diễn hoạ ven đê và trong công viên ----------
  const cayGan = [];
  for (let x = -270; x < 140; x += trong(7, 11)) cayGan.push([x, trong(13.6, 16), trong(0.8, 1.15)]);
  for (let x = -270; x < 140; x += trong(10, 15)) cayGan.push([x, trong(18.5, 23), trong(0.95, 1.3)]);
  [[-125, -48], [128, 142]].forEach(([a, b]) => {
    for (let x = a; x < b; x += trong(11, 15)) cayGan.push([x, trong(-13, -6), trong(0.7, 0.95)]);
  });
  const cayXa = [];
  for (let x = -270; x < 140; x += trong(9, 14)) cayXa.push([x, trong(27, 33), trong(0.95, 1.3)]);
  for (let x = -270; x < 140; x += trong(10, 16)) cayXa.push([x, trong(37, 47), trong(1.1, 1.5)]);
  // mỗi dáng cây là một tấm vẽ, gieo nhiều bản
  const trongCay = (kieu, ds, rong, cao) => gieo(tamDung, vatVe(vanCay(kieu), { dua: 0.006, thoang: 1 }), ds.length, (i, o) => {
    const [x, v, sx] = ds[i];
    o.position.set(x, yDat(v) - 0.05, -v);
    o.scale.set(rong * sx * (ngau() < 0.5 ? -1 : 1), cao * sx * trong(0.9, 1.12), 1);
  });
  const chiaDang = (ds, dang, rong, cao) => {
    const nhomDang = dang.map(() => []);
    ds.forEach((c) => nhomDang[Math.floor(ngau() * dang.length)].push(c));
    nhomDang.forEach((n, i) => trongCay(dang[i], n, rong, cao));
  };
  chiaDang(cayGan, ['tron', 'giot', 'may', 'vuong', 'tru', 'kho', 'la', 'tang'], 5.8, 7);
  chiaDang(cayXa, ['mang', 'mang2', 'tron', 'may', 'giot'], 6.2, 7.6);
  // rặng cây xa ở bờ bên kia và phía sau công viên: chỉ còn mảng loang
  const xaBo = [];
  for (let i = 0; i < 300; i++) {
    const benKia = i < 190;
    const v = benKia ? trong(-322, -298) : trong(52, 92);
    xaBo.push([benKia ? trong(-540, 240) : trong(-280, 160), v, trong(0.8, 1.6)]);
  }
  chiaDang(xaBo, ['mang', 'mang2'], 5.6, 6.4);

  // ---------- cầu Thủ Cương mới, 300 m về phía bắc ----------
  // Nhịp chính 280 m; trụ tây đứng giữa sông cao khoảng 112 m trên mặt cầu, trụ đông khoảng 66 m.
  // Mỗi trụ là một vòm thép hở đáy, hai chân ôm hai bên mặt cầu và đặt lệch nhau, cả vòm ngả ra phía ngoài nhịp.
  const trang = chat('#ffffff', { side: T.DoubleSide });
  const vienCau = new T.LineBasicMaterial({ color: '#000000' });
  const loTru = new T.MeshBasicMaterial({ color: '#000000', side: T.DoubleSide });
  const U_CAU = -300;
  const Y_CAU = 9;
  const NUA_CAU = 25;
  const khoiCau = (g) => {
    const m = new T.Mesh(g, trang);
    m.add(new T.LineSegments(new T.EdgesGeometry(g, 28), vienCau));
    canh.add(m);
    return m;
  };
  // mặt cầu chạy đông – tây: đáy dầm cong, dày ở chân trụ, mỏng ở giữa nhịp
  const dayCau = [[110, 7], [40, 6], [-6, 2.2], [-50, 5.3], [-100, 6.8], [-146, 7.2], [-200, 6.7], [-245, 5.1], [-286, 1.4], [-330, 5.4], [-400, 7]];
  const hinhDam = new T.Shape([...dayCau.map(([v, y]) => new T.Vector2(v, y)), new T.Vector2(-400, Y_CAU), new T.Vector2(110, Y_CAU)]);
  const damG = new T.ExtrudeGeometry(hinhDam, { depth: NUA_CAU * 2, bevelEnabled: false });
  damG.rotateY(Math.PI / 2); // trục v của hình → +v, bề dày → +X
  damG.translate(U_CAU - NUA_CAU, 0, 0);
  khoiCau(damG);
  [70, -345, -395].forEach((v) => canh.add(hop(30, 16, 4, trang, U_CAU, -1, -v)));
  // lan can và cột đèn cong
  [-1, 1].forEach((ben) => canh.add(hop(0.3, 1.1, 510, trang, U_CAU + ben * NUA_CAU, Y_CAU + 0.55, 145)));
  const cotDenG = new T.TubeGeometry(new T.QuadraticBezierCurve3(new T.Vector3(0, 0, 0), new T.Vector3(0, 10, 0), new T.Vector3(-3.6, 11, 0)), 10, 0.24, 5);
  const cotDen = chat('#ffffff');
  for (let v = -390; v <= 100; v += 17) {
    [-1, 1].forEach((ben) => {
      const c = new T.Mesh(cotDenG, cotDen);
      c.position.set(U_CAU + ben * (NUA_CAU - 3), Y_CAU, -v);
      if (ben < 0) c.rotation.y = Math.PI;
      canh.add(c);
    });
  }
  const dayCap = [];
  const truCau = ({ vTru, cao, rong, nga, huong, lech }) => {
    const co = cao / 112;
    // đường tim vòm (ngang theo nửa bề rộng, cao trên mặt cầu)
    const dang = [[0.86, -17], [1, 0], [1.04, 0.22 * cao], [1, 0.44 * cao], [0.89, 0.64 * cao], [0.7, 0.81 * cao], [0.47, 0.925 * cao], [0.24, 0.982 * cao]];
    const diem = [...dang.map(([w, h]) => [w, h]), [0, cao], ...dang.slice().reverse().map(([w, h]) => [-w, h])];
    const cong = new T.CatmullRomCurve3(diem.map(([w, h]) => new T.Vector3(w * rong, h, 0)), false, 'centripetal');
    const vTai = (x, h) => vTru + (x / rong) * (lech / 2) + huong * nga * Math.max(0, h);
    const day = (h) => (10 - 4 * Math.min(1, Math.max(0, h) / cao)) * (0.7 + 0.3 * co); // bề dày trong mặt vòm
    const sau = (h) => (8 + 17 * Math.pow(1 - Math.min(1, Math.max(0, h) / cao), 2.6)) * (0.65 + 0.35 * co); // bề sâu dọc cầu
    const N = 90;
    const tram = [];
    for (let i = 0; i <= N; i++) {
      const p = cong.getPointAt(i / N);
      const t = cong.getTangentAt(i / N);
      const nx = -t.y;
      const ny = t.x;
      const a = day(p.y) / 2;
      const b = sau(p.y) / 2;
      const z = -vTai(p.x, p.y);
      tram.push({
        p,
        goc: [
          [U_CAU + p.x + nx * a, Y_CAU + p.y + ny * a, z + b],
          [U_CAU + p.x + nx * a, Y_CAU + p.y + ny * a, z - b],
          [U_CAU + p.x - nx * a, Y_CAU + p.y - ny * a, z - b],
          [U_CAU + p.x - nx * a, Y_CAU + p.y - ny * a, z + b],
        ],
      });
    }
    const vt = [];
    const cs = [];
    for (let mat = 0; mat < 4; mat++) {
      const dau = vt.length / 3;
      tram.forEach((s) => vt.push(...s.goc[mat], ...s.goc[(mat + 1) % 4]));
      for (let i = 0; i < N; i++) {
        const k = dau + i * 2;
        cs.push(k, k + 2, k + 1, k + 1, k + 2, k + 3);
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(vt, 3));
    g.setIndex(cs);
    g.computeVertexNormals();
    khoiCau(g);
    const trong_ = -huong; // phía nhịp chính
    [-1, 1].forEach((ben) => {
      const v0 = vTru + ben * (lech / 2);
      // chân trụ loe dài rồi nhập vào dầm
      const h1 = 0.24 * cao;
      const lui = -nga * h1;
      const chanH = new T.Shape();
      chanH.moveTo(0.46 * cao, 0);
      chanH.quadraticCurveTo(6 * co + lui * 0.3, 1.5, lui + 2.5, h1);
      chanH.lineTo(lui - 2.5, h1);
      chanH.quadraticCurveTo(lui * 0.5 - 7 * co, 2, -0.22 * cao, 0);
      chanH.lineTo(-0.16 * cao, -5);
      chanH.lineTo(0.3 * cao, -5);
      const beDay = day(0) * 0.82;
      const chanG = new T.ExtrudeGeometry(chanH, { depth: beDay, bevelEnabled: false, curveSegments: 18 });
      chanG.translate(0, 0, -beDay / 2);
      chanG.rotateY((trong_ * Math.PI) / 2);
      chanG.translate(U_CAU + ben * rong, Y_CAU, -v0);
      khoiCau(chanG);
      // lỗ bầu dục xuyên chân trụ
      const hLo = 0.13 * cao;
      [-1, 1].forEach((mat) => {
        const lo = new T.Mesh(new T.CircleGeometry(1, 24), loTru);
        lo.scale.set(day(hLo) * 0.27, 0.085 * cao, 1);
        lo.position.set(U_CAU + ben * rong * 1.025, Y_CAU + hLo, -vTai(ben * rong, hLo) + mat * (sau(hLo) / 2 + 0.25));
        canh.add(lo);
      });
      if (vTru < -100) canh.add(hop(15, 12, 34, trang, U_CAU + ben * rong * 0.9, NUOC_THUONG, -v0));
      // dây cáp xoè từ chân vòm xuống hai mép mặt cầu
      const soDay = 14;
      for (let k = 0; k < soDay; k++) {
        const h = cao * (0.4 + (0.54 * k) / soDay);
        let gan_ = null;
        tram.forEach((s) => {
          if (Math.sign(s.p.x) === ben && (!gan_ || Math.abs(s.p.y - h) < Math.abs(gan_.y - h))) gan_ = s.p;
        });
        [-1, 1].forEach((phia) => {
          const vChan = vTru + phia * (24 + k * 8.6);
          dayCap.push(U_CAU + gan_.x, Y_CAU + gan_.y, -vTai(gan_.x, gan_.y), U_CAU + ben * (NUA_CAU - 1), Y_CAU, -vChan);
        });
      }
    });
  };
  truCau({ vTru: -6, cao: 66, rong: 29.5, nga: 0.4, huong: 1, lech: 16 }); // trụ đông, thấp, ngả về phía đông
  truCau({ vTru: -286, cao: 112, rong: 31.5, nga: 0.34, huong: -1, lech: 25 }); // trụ tây, cao, đứng giữa sông, ngả về phía tây
  const hinhCap = new T.BufferGeometry();
  hinhCap.setAttribute('position', new T.Float32BufferAttribute(dayCap, 3));
  canh.add(new T.LineSegments(hinhCap, new T.LineBasicMaterial({ color: '#000000', transparent: true, opacity: 0.75 })));

  // ---------- bờ bên kia: dãy nhà cao tầng và dãy núi phía tây; phía đông bắc là vài bóng công nghiệp cũ ----------
  const nhaXa = chat('#ffffff', { emissive: '#333333' });
  for (let x = -520; x < 260; x += trong(14, 30)) {
    const cao = trong(22, 58);
    canh.add(vien(hop(trong(8, 14), cao, 10, nhaXa, x, cao / 2 - 3, trong(325, 420))));
  }
  const nui = new T.Shape();
  nui.moveTo(-900, -10);
  for (let x = -900; x <= 600; x += 50) nui.lineTo(x, 34 + 30 * Math.sin(x * 0.011) + 16 * Math.sin(x * 0.029 + 2) + trong(0, 10));
  nui.lineTo(600, -10);
  const nuiL = new T.Mesh(new T.ShapeGeometry(nui), new T.MeshBasicMaterial({ color: '#ffffff', side: T.DoubleSide, fog: false }));
  nuiL.position.z = 640;
  canh.add(nuiL);
  const sat = chat('#ffffff');
  [[-390, 70, 46], [-420, 92, 70], [-455, 75, 34]].forEach(([x, v, cao]) => {
    canh.add(vien(hop(14, cao * 0.5, 14, sat, x, cao * 0.25, -v)), vien(hop(2.2, cao, 2.2, sat, x + 9, cao / 2, -v - 6)));
  });

  const canhQuan = new T.Group();
  canh.children.filter((c) => !c.isLight && c !== nang.target).forEach((c) => canhQuan.add(c));
  canh.add(canhQuan);

  // ---------- sàn ----------
  const nhom = () => {
    const g = new T.Group();
    canh.add(g);
    return g;
  };
  const SAN = [[-0.2, -0.3], [39.5, -0.3], [44.3, -0.1], [53.9, 0.62], [75.9, 2.3], [75.5, 6.85], [53.6, 5.2], [44, 4.5], [39.5, 4.3], [-0.2, 4.3]];
  const nha = nhom(); // sàn, tường, kính, đồ đạc: hiện ở cảnh hai
  const san = vien(bong(dun(SAN, -0.3, 0.3, chat('#ffffff'))));
  matDi.push(san);
  nha.add(san);
  const docDoc = (ds, y1, y2) => {
    // ramp: bốn điểm, hai điểm đầu sát sàn
    const g = new T.BufferGeometry();
    const p = ds.map((q, i) => [q[0], i === 0 || i === 3 ? y1 : y2, -q[1]]);
    g.setAttribute('position', new T.Float32BufferAttribute(p.flat(), 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    g.computeVertexNormals();
    return vien(new T.Mesh(g, chat('#ffffff', { side: T.DoubleSide })));
  };
  nha.add(docDoc([[-10.9, 0], [0, 0], [0, 3.3], [-10.9, 3.3]], -0.29, -0.02));
  const venSan = den();

  const trongNha = nhom(); // tường, kính, đồ đạc: mọc lên từ sàn

  // ---------- tường lau, dải kính ----------
  const tuongLau = new T.MeshBasicMaterial({ color: '#ffffff' });
  // thân lau: những nét đứng mảnh, nhạt
  const netLau = new T.LineBasicMaterial({ color: '#8c8c8c' });
  netLau.onBeforeCompile = (sd) => {
    sd.fragmentShader = sd.fragmentShader.replace('#include <opaque_fragment>', '#include <opaque_fragment>\ngl_FragColor.a = 0.5;');
  };
  netLau.customProgramCacheKey = () => 'matcat-lau';
  const veLau = (q) => {
    const vt = [];
    q.forEach((a, i) => {
      const b = q[(i + 1) % q.length];
      const dai = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (dai < 0.5) return;
      const nu = -(b[1] - a[1]) / dai;
      const nv = (b[0] - a[0]) / dai;
      for (let d = 0.2; d < dai - 0.1; d += 0.28) {
        const u = a[0] + ((b[0] - a[0]) * d) / dai;
        const v = a[1] + ((b[1] - a[1]) * d) / dai;
        // vạch ở cả hai phía cạnh, phía nằm trong tường thì bị che
        [-0.008, 0.008].forEach((k) => vt.push(u + nu * k, 0.12, -(v + nv * k), u + nu * k, 2.58, -(v + nv * k)));
      }
    });
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(vt, 3));
    return new T.LineSegments(g, netLau);
  };
  // kính: lớp giấy mờ cho nét phía sau nhạt đi; không đụng tới alpha mà bước lọc nét đang dùng
  const kinh = new T.MeshBasicMaterial({
    color: '#ffffff', transparent: true, opacity: 0.45, depthWrite: false, side: T.DoubleSide,
    blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor,
  });
  const tuongDac = [];
  dl.tuong.forEach((q) => {
    const tuong_ = vien(dun(q, 0, 2.7, tuongLau.clone()));
    trongNha.add(veLau(q));
    tuongDac.push(tuong_);
    trongNha.add(tuong_);
  });
  dl.kinh.forEach((q) => {
    trongNha.add(vien(dun(q, 0, 3.58, kinh)));
    // đố đứng cách nhau chừng 3 m, có ở cả hai đầu đoạn kính
    const [a, b] = [q[0], q[1]];
    const nhip = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3));
    for (let s = 0; s <= nhip; s++) {
      const t = s / nhip;
      trongNha.add(hop(0.05, 3.58, 0.05, venSan, a[0] + (b[0] - a[0]) * t, 1.79, -(a[1] + (b[1] - a[1]) * t)));
    }
  });
  daiKinhTren.forEach((q) => trongNha.add(vien(dun(q, 2.72, 0.86, kinh))));
  // đồ đạc
  const goMau = new T.MeshBasicMaterial({ color: '#ffffff' });
  const goSang = goMau;
  dl.do.forEach((q) => trongNha.add(vien(bong(dun(q, 0, 0.45, goMau)))));
  dl.tron.forEach(([u, v, r]) => {
    const ban = new T.Mesh(new T.CylinderGeometry(r, r, 0.035, 18), goSang);
    const cao = r < 0.25 ? 0.42 : 0.72;
    ban.position.set(u, cao, -v);
    const chan = new T.Mesh(new T.CylinderGeometry(0.02, 0.02, cao, 6), venSan);
    chan.position.set(u, cao / 2, -v);
    trongNha.add(bong(ban), chan);
  });
  // vài tác phẩm trên sân nghệ thuật
  const cam = chat('#ffffff');
  const da = chat('#ffffff', { flatShading: true });
  [[58, 2.6, new T.TorusGeometry(0.55, 0.14, 8, 24), cam], [62.6, 3.6, new T.TorusGeometry(0.6, 0.25, 8, 20), da], [67.4, 3.3, new T.TorusKnotGeometry(0.42, 0.1, 60, 8), cam], [71.4, 4.4, new T.DodecahedronGeometry(0.65, 0), da]].forEach(([u, v, g, m]) => {
    const tp = new T.Mesh(g, m);
    tp.position.set(u, 1.35, -v);
    trongNha.add(bong(tp), vien(bong(hop(0.8, 0.6, 0.8, da, u, 0.3, -v))));
  });

  // ---------- cột tròn mảnh, đường kính 11 cm, đầu cột ăn vào lớp mái ----------
  const thep = den();
  const thanCot = new T.CylinderGeometry(0.038, 0.038, 3.67, 12);
  thanCot.translate(0, 3.67 / 2, 0);
  const cotNhom = nhom();
  dl.cot.forEach(([u, v]) => {
    const c = new T.Mesh(thanCot, thep);
    c.position.set(u, 0, -v);
    cotNhom.add(c);
  });

  // ---------- mái ----------
  const mai = nhom();
  const vatMai = new T.MeshBasicMaterial({ color: '#ffffff' });
  const vienMai = MUC.clone();
  vienMai.transparent = true;
  const thanMai = dun(dl.mai, 3.6, 0.13, vatMai, dl.lo);
  thanMai.add(new T.LineSegments(new T.EdgesGeometry(thanMai.geometry, 40), vienMai));
  mai.add(thanMai);
  // dải đất đậm dưới sàn khi nhìn mặt đứng
  const nen = new T.Mesh(new T.PlaneGeometry(600, 80), new T.MeshBasicMaterial({ color: '#bcbcbc', fog: false }));
  nen.position.set(37, -40.3, 2.2);
  canh.add(nen);

  // ---------- cột đo lũ, hồ sỏi, vòi nước ở đuôi mái ----------
  const duoi = dl.mai.reduce((a, p) => (p[0] > a[0] ? p : a), dl.mai[0]);
  const ho = [duoi[0] + 0.7, duoi[1]];
  const gi = chat('#ffffff');
  const vachDo = den();
  const coTD = nhom();
  coTD.add(vien(bong(hop(0.55, 6.3, 0.55, gi, ho[0] + 1.7, 2.85, -ho[1]))));
  for (let y = 0.3; y < 5.6; y += 0.45) coTD.add(hop(0.57, 0.04, 0.3, vachDo, ho[0] + 1.7, y, -ho[1]));
  const matHo = new T.Mesh(new T.CircleGeometry(1.5, 28), chatNuoc({ map: vanRieng(0.6, 0.6) }));
  matHo.rotation.x = -Math.PI / 2;
  matHo.position.set(ho[0], -0.27, -ho[1]);
  coTD.add(matHo);
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2;
    const soi = new T.Mesh(new T.DodecahedronGeometry(trong(0.14, 0.25), 0), da);
    soi.position.set(ho[0] + Math.cos(a) * 1.65, -0.22, -ho[1] + Math.sin(a) * 1.65);
    coTD.add(soi);
  }

  // ---------- người bóng đen ----------
  const anhNguoi = async (hinh, khung) => {
    const [x, y, r, c] = khung;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${r} ${c}" width="${r / 2}" height="${c / 2}" color="#1c1a17">${hinh}</svg>`;
    const a = new Image();
    a.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    await a.decode();
    return anhVe(a.width, a.height, (g) => g.drawImage(a, 0, 0));
  };
  const dung_ = await anhNguoi(dl.dung, [-140, -1010, 300, 1010]);
  const ngoi_ = await anhNguoi(dl.ngoi, [-300, -1320, 930, 1320]);
  const matDung = new T.SpriteMaterial({ map: dung_, alphaTest: 0.3 });
  const matNgoi = new T.SpriteMaterial({ map: ngoi_, alphaTest: 0.3 });
  const nguoiNha = nhom();
  const dat = (nhomCha, matChat, rong, cao, u, v, y) => {
    const s = new T.Sprite(matChat);
    s.center.set(0.5, 0);
    s.scale.set(rong, cao, 1);
    s.position.set(u, y, -v);
    nhomCha.add(s);
    return s;
  };
  [[10.5, 2.2], [23, 2], [34.2, 2.3], [42.6, 1.5], [57, 4.4], [69, 5.1]].forEach(([u, v]) => dat(nguoiNha, matDung, 0.52, 1.72, u, v, 0));
  [[1.5, 1.05], [15.4, 1.5], [37.6, 1.3]].forEach(([u, v]) => dat(nguoiNha, matNgoi, 0.93, 1.32, u, v, 0));
  // ---------- bảng bài viết: chạm hay đi tới gần thì đọc được ----------
  // đứng dọc lối đi ven sông, ngoài các phòng, cho bên trong thoáng
  const CHO_BANG = [[79, -0.7], [66, -0.9], [40.6, -1.0], [26.2, -1.0], [19.4, -1.0], [10.2, -1.0]];
  const bangBai = nhom();
  const phong = getComputedStyle(canvas).fontFamily || 'sans-serif';
  // bảng triển lãm: khung sắt đen, dải vải treo (ảnh, chữ đánh máy, dấu bốn ô) và hộp đèn trên bục trắng
  const MAY_CHU = '"Courier New", Courier, monospace';
  // chia chữ thành các dòng vừa bề ngang; dài quá số dòng thì dừng bằng dấu ba chấm
  const xuongDong = (c, chu, rong, toiDa) => {
    const dong = [''];
    chu.split(/\s+/).forEach((tu) => {
      const thu = (dong[dong.length - 1] + ' ' + tu).trim();
      if (c.measureText(thu).width > rong && dong[dong.length - 1]) dong.push(tu);
      else dong[dong.length - 1] = thu;
    });
    if (dong.length > toiDa) {
      dong.length = toiDa;
      let cuoi = dong[toiDa - 1];
      while (c.measureText(cuoi + '…').width > rong && cuoi.includes(' ')) cuoi = cuoi.slice(0, cuoi.lastIndexOf(' '));
      dong[toiDa - 1] = cuoi.replace(/[,;:.]$/, '') + '…';
    }
    return dong;
  };
  // dấu bốn ô: vạch mặt cắt, vách lau, vòm, bậc thang
  const dauBonO = (c, x, y, o, khe) => {
    const nen = (cot, hang, mau, ve_) => {
      c.save();
      c.translate(x + cot * (o + khe), y + hang * (o + khe));
      c.beginPath();
      c.rect(0, 0, o, o);
      c.clip();
      c.fillStyle = mau;
      c.fillRect(0, 0, o, o);
      ve_();
      c.restore();
    };
    nen(0, 0, '#a8492f', () => {
      c.fillStyle = '#efe6d6';
      c.fillRect(0, o * 0.54, o, o * 0.12);
      c.fillRect(o * 0.24, o * 0.18, o * 0.08, o * 0.4);
      c.fillRect(o * 0.68, o * 0.18, o * 0.08, o * 0.4);
    });
    nen(1, 0, '#c9a46a', () => {
      c.fillStyle = '#4a3424';
      for (let k = 0; k < 5; k++) c.fillRect(o * (0.08 + k * 0.19), 0, o * 0.08, o);
    });
    nen(0, 1, '#5f6b3f', () => {
      c.fillStyle = '#d9c9a5';
      c.beginPath();
      c.arc(o / 2, o * 0.62, o * 0.32, Math.PI, 0);
      c.rect(o * 0.18, o * 0.62, o * 0.64, o * 0.38);
      c.fill();
    });
    nen(1, 1, '#4a3424', () => {
      c.fillStyle = '#c07a4c';
      for (let k = 0; k < 4; k++) c.fillRect(o * k * 0.25, o * (0.75 - k * 0.22), o * 0.25, o);
    });
  };
  const veVai = (tex, b, anh, mau) => {
    const c = tex.image.getContext('2d');
    c.filter = 'none';
    c.fillStyle = '#f6f3ec';
    c.fillRect(0, 0, 480, 1280);
    // nếp vải: bóng rất nhạt ở hai mép và mép trên vắt qua thanh ngang
    const nep = c.createLinearGradient(0, 0, 480, 0);
    [[0, 0.07], [0.09, 0], [0.62, 0], [0.74, 0.025], [0.9, 0], [1, 0.08]].forEach(([t, a]) => nep.addColorStop(t, `rgba(60,48,30,${a})`));
    c.fillStyle = nep;
    c.fillRect(0, 0, 480, 1280);
    c.fillStyle = 'rgba(60,48,30,0.1)';
    c.fillRect(0, 36, 480, 5);
    c.fillStyle = '#dedad2';
    c.fillRect(42, 74, 396, 560);
    if (anh) {
      const k = Math.max(396 / anh.width, 560 / anh.height);
      c.filter = mau ? 'saturate(1.2) brightness(1.04)' : 'grayscale(1) contrast(1.08)';
      c.drawImage(anh, (anh.width - 396 / k) / 2, (anh.height - 560 / k) / 2, 396 / k, 560 / k, 42, 74, 396, 560);
      c.filter = 'none';
    }
    c.textAlign = 'center';
    c.textBaseline = 'alphabetic';
    c.fillStyle = '#26221c';
    c.font = `700 31px ${MAY_CHU}`;
    xuongDong(c, b.m || b.t, 420, 8).forEach((d, i) => c.fillText(d, 240, 690 + i * 40));
    c.fillStyle = mau ? '#a8492f' : '#6a6862';
    c.font = `700 24px ${MAY_CHU}`;
    c.fillText(b.k.toUpperCase(), 240, 1038);
    c.filter = mau ? 'none' : 'grayscale(1)';
    dauBonO(c, 166, 1076, 68, 12);
    c.filter = 'none';
    tex.needsUpdate = true;
  };
  const veHop = (tex, b, mau) => {
    const c = tex.image.getContext('2d');
    c.fillStyle = mau ? '#fffaf0' : '#f8f7f3';
    c.fillRect(0, 0, 640, 200);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = '#1d1b17';
    // câu ngắn trên hộp đèn: phần đầu của tên bài, chữ in hoa
    const ngan = b.t.split(/[:?!]|, /)[0].trim().toUpperCase();
    let co = 46;
    let dong;
    do {
      c.font = `700 ${co}px ${MAY_CHU}`;
      dong = xuongDong(c, ngan, 560, 9);
      co -= 2;
    } while (dong.length > 2 && co > 30);
    if (dong.length > 3) dong = xuongDong(c, ngan, 560, 3);
    dong.forEach((d, i) => c.fillText(d, 320, 104 + (i - (dong.length - 1) / 2) * (co + 10)));
    tex.needsUpdate = true;
  };
  // alpha 0,25: bước lọc nét giữ nguyên màu của bảng
  const chatBang = (map) => {
    const m = new T.MeshBasicMaterial({ map, fog: false, toneMapped: false });
    m.onBeforeCompile = (sd) => {
      sd.fragmentShader = sd.fragmentShader.replace('#include <opaque_fragment>', '#include <opaque_fragment>\ngl_FragColor.a = 0.25;');
    };
    m.customProgramCacheKey = () => 'matcat-bang';
    return m;
  };
  const tamVai = new T.PlaneGeometry(0.6, 1.6);
  const tamHop = new T.PlaneGeometry(0.58, 0.18);
  const satKhung = den();
  const bucTrang = new T.MeshBasicMaterial({ color: '#ffffff' });
  const bang_ = baiViet.slice(0, CHO_BANG.length).map((b, i) => {
    const [u, v] = CHO_BANG[i];
    const vaiXam = anhVe(480, 1280, () => {});
    const vaiMau = anhVe(480, 1280, () => {});
    const hopXam = anhVe(640, 200, () => {});
    const hopMau = anhVe(640, 200, () => {});
    [vaiXam, vaiMau].forEach((t) => (t.anisotropy = netRo));
    const veDu = (anh) => {
      veVai(vaiXam, b, anh);
      veVai(vaiMau, b, anh, true);
      veHop(hopXam, b);
      veHop(hopMau, b, true);
    };
    veDu();
    const anh = new Image();
    anh.onload = () => veDu(anh);
    anh.src = b.a;
    const matVai = chatBang(vaiXam);
    const matHop = chatBang(hopXam);
    const g = new T.Group();
    const bam = (l) => {
      l.userData.bai = i;
      g.add(l);
    };
    [1, -1].forEach((ben) => {
      const vai = new T.Mesh(tamVai, matVai);
      vai.rotation.y = (ben * Math.PI) / 2;
      vai.position.set(ben * 0.026, 1.34, 0);
      bam(vai);
      const chu = new T.Mesh(tamHop, matHop);
      chu.rotation.y = (ben * Math.PI) / 2;
      chu.position.set(ben * 0.116, 0.46, 0);
      bam(chu);
    });
    // khung: hai cột, thanh trên cho vải vắt qua, thanh giằng dưới dải vải
    [-0.39, 0.39].forEach((z) => g.add(hop(0.032, 1.86, 0.032, satKhung, 0, 1.22, z)));
    [2.135, 0.62].forEach((y) => g.add(hop(0.032, 0.032, 0.81, satKhung, 0, y, 0)));
    // bục và hộp đèn
    bam(vien(hop(0.26, 0.36, 0.66, bucTrang, 0, 0.18, 0)));
    bam(vien(hop(0.22, 0.19, 0.62, bucTrang, 0, 0.46, 0)));
    g.position.set(u, -0.3, -v);
    bangBai.add(g);
    return { u, v, matVai, matHop, vaiXam, vaiMau, hopXam, hopMau };
  });
  // ---------- chướng ngại: tường, kính, đồ đạc, cột ----------
  const R = 0.22; // bán kính người đi
  const daGiac = [...dl.tuong, ...dl.kinh, ...dl.do, ...bang_.map(({ u, v }) => [[u - 0.13, v - 0.42], [u + 0.13, v - 0.42], [u + 0.13, v + 0.42], [u - 0.13, v + 0.42]])].map((q) => ({
    q,
    u1: Math.min(...q.map((p) => p[0])) - R,
    u2: Math.max(...q.map((p) => p[0])) + R,
    v1: Math.min(...q.map((p) => p[1])) - R,
    v2: Math.max(...q.map((p) => p[1])) + R,
  }));
  const tron = [
    ...dl.cot.map(([u, v]) => [u, v, 0.07]),
    ...dl.tron,
    [ho[0] + 1.7, ho[1], 0.4],
    [ho[0], ho[1], 1.5],
    ...[[58, 2.6], [62.6, 3.6], [67.4, 3.3], [71.4, 4.4]].map(([u, v]) => [u, v, 0.55]),
  ];
  const trongDaGiac = (q, u, v) => {
    let co = false;
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      const [a, b] = q[i];
      const [c, d] = q[j];
      if (b > v !== d > v && u < ((c - a) * (v - b)) / (d - b) + a) co = !co;
    }
    return co;
  };
  const ganCanh = (q, u, v) => {
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      const [a, b] = q[j];
      const du = q[i][0] - a;
      const dv = q[i][1] - b;
      const t = kep(((u - a) * du + (v - b) * dv) / (du * du + dv * dv || 1));
      if (Math.hypot(u - a - du * t, v - b - dv * t) < R) return true;
    }
    return false;
  };
  const vuong = (u, v) =>
    u < -220 || u > 130 || v < -22 || v > 19.5 ||
    tron.some(([a, b, r]) => Math.hypot(u - a, v - b) < r + R) ||
    daGiac.some((d) => u > d.u1 && u < d.u2 && v > d.v1 && v < d.v2 && (trongDaGiac(d.q, u, v) || ganCanh(d.q, u, v)));
  const caoDo = (u, v) => {
    if (trongDaGiac(SAN, u, v)) return 0;
    if (u >= -10.9 && u < -0.2 && v >= 0 && v <= 3.3) return Math.max(yDat(v), -0.29 + ((u + 10.9) / 10.7) * 0.27);
    return yDat(v);
  };

  // ---------- người đi: dáng khối đơn giản, chân bước ----------
  const nguoiDi = nhom();
  const ao = den();
  const thanG = new T.LatheGeometry([[0.001, 0.8], [0.12, 0.82], [0.135, 0.94], [0.115, 1.1], [0.15, 1.28], [0.175, 1.42], [0.13, 1.49], [0.045, 1.53], [0.038, 1.6], [0.001, 1.6]].map(([r, y]) => new T.Vector2(r, y)), 16);
  thanG.scale(0.72, 1, 1.12); // trước – sau mỏng hơn vai
  const chanG = new T.CylinderGeometry(0.066, 0.058, 0.8, 8);
  const tayG = new T.CapsuleGeometry(0.043, 0.56, 3, 8);
  const banChanG = new T.BoxGeometry(0.22, 0.055, 0.1);
  const dauG = new T.SphereGeometry(0.105, 16, 14);
  const taoNguoi = () => {
    const g = new T.Group();
    const than_ = new T.Mesh(thanG, ao);
    const dau = new T.Mesh(dauG, ao);
    dau.scale.set(0.95, 1.22, 0.88);
    dau.position.set(0.012, 1.71, 0);
    const chan = [-0.085, 0.085].map((z) => {
      const khop = new T.Group();
      khop.position.set(0, 0.84, z);
      const ong = new T.Mesh(chanG, ao);
      ong.position.y = -0.4;
      const ban = new T.Mesh(banChanG, ao);
      ban.position.set(0.05, -0.812, 0);
      khop.add(bong(ong), ban);
      g.add(khop);
      return khop;
    });
    const tay = [-0.225, 0.225].map((z) => {
      const khop = new T.Group();
      khop.position.set(0, 1.42, z);
      const ong = new T.Mesh(tayG, ao);
      ong.position.y = -0.31;
      khop.add(ong);
      g.add(khop);
      return khop;
    });
    g.add(bong(than_), bong(dau));
    nguoiDi.add(g);
    let pha = 0;
    // huong: góc trong mặt bằng (u, v); quang: quãng đường vừa đi
    g.buoc = (u, v, huong, quang, dt, caoRieng) => {
      pha += quang * 3.6;
      const biendo = quang > 0.0005 ? 0.55 : 0;
      const s = Math.sin(pha) * biendo;
      chan[0].rotation.z = s;
      chan[1].rotation.z = -s;
      tay[0].rotation.z = -s * 0.7;
      tay[1].rotation.z = s * 0.7;
      const y = caoRieng ?? caoDo(u, v);
      g.position.set(u, g.position.y + (y - g.position.y) * Math.min(1, dt * 14 || 1), -v);
      g.rotation.y = huong;
    };
    return g;
  };

  // người dạo quanh: mỗi người đi qua đi lại theo một đường
  const DUONG_DAO = [ // [từ, tới, màu cũ không dùng, tốc độ]
    [[-30, 8.6], [110, 8.6], '#4d5a66', 1.2],
    [[96, 10.4], [-22, 10.4], '#6d7f57', 1.0],
    [[-18, -2.2], [72, -2.2], '#56524a', 1.35],
    [[19.6, -2.2], [19.6, 6.8], '#8a6a4a', 0.8],
    [[41.8, 7], [41.8, -2.3], '#3f6a70', 0.9],
    [[55.5, 2], [74, 3.6], '#7a5a6a', 0.7],
    [[6, 4.45], [38, 4.45], '#a08a4a', 0.95],
    [[70, 16], [4, 16], '#55636f', 1.1],
  ];
  const khachDao = DUONG_DAO.map(([a, b, mau, toc], k) => {
    const g = taoNguoi();
    const dai = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return { g, a, b, toc, dai, s: ((k * 0.37) % 1) * dai, chieu: 1 };
  });

  // ---------- ngày tuyết ----------
  // mọi thứ ngoài trời còn lại (đất, mái, cầu, nhà xa...) phủ tuyết ở mặt ngửa; trong nhà thì không
  const trongNhaHet = new Set();
  [nha, trongNha, nguoiDi].forEach((g) => g.traverse((o) => o.material && trongNhaHet.add(o.material)));
  canh.traverse((o) => {
    const m = o.material;
    if (o.isMesh && m && m.isMeshLambertMaterial && !m.userData.daSua && !trongNhaHet.has(m)) suaVat(m);
  });
  const soBong = nho ? 3000 : 6500;
  const bongVt = new Float32Array(soBong * 3);
  for (let i = 0; i < soBong; i++) bongVt.set([trong(-24, 24), trong(-4, 15), trong(-24, 24)], i * 3);
  const hinhBong = new T.BufferGeometry();
  hinhBong.setAttribute('position', new T.BufferAttribute(bongVt, 3));
  const anhBong = anhVe(64, 64, (c) => {
    c.beginPath();
    c.arc(32, 32, 26, 0, Math.PI * 2);
    c.fillStyle = '#ffffff';
    c.fill();
    net(c, 8);
  });
  const vatBong = new T.PointsMaterial({ map: anhBong, size: 0.11, alphaTest: 0.5, fog: false });
  vatBong.onBeforeCompile = (sd) => {
    sd.fragmentShader = sd.fragmentShader.replace('#include <opaque_fragment>', '#include <opaque_fragment>\ngl_FragColor.a = 0.5;');
  };
  vatBong.customProgramCacheKey = () => 'matcat-bong';
  const bongTuyet = new T.Points(hinhBong, vatBong);
  bongTuyet.frustumCulled = false;
  bongTuyet.visible = false;
  canh.add(bongTuyet);
  // mặt hồ đóng băng và người trượt băng trước hiên
  const bang = new T.Mesh(new T.PlaneGeometry(X1 - X0, 302 + V_MEP), chat('#ffffff', { transparent: true, opacity: 0, emissive: '#2a2a2a' }));
  bang.rotation.x = -Math.PI / 2;
  bang.position.set((X0 + X1) / 2, NUOC_THUONG + 0.04, (302 - V_MEP) / 2);
  bang.visible = false;
  canh.add(bang);
  const truotBang = [[6, -34, 5, 0.5], [18, -44, 8, -0.35], [31, -33, 4, 0.7], [40, -52, 9, 0.3], [52, -38, 6, -0.55], [64, -46, 7, 0.45], [-12, -40, 6, 0.4], [24, -60, 10, -0.28], [78, -34, 5, -0.6], [-34, -50, 8, 0.33]].map(([u, v, r, w], k) => ({
    g: taoNguoi(),
    u,
    v,
    r,
    w,
    a: k * 1.7,
  }));
  let tuyetDich = 0;

  // ---------- người xem ----------
  const toi = { u: 84, v: -2.2, huong: Math.PI };
  const minh = taoNguoi();
  // vòng dưới chân để biết mình là ai giữa các bóng đen
  const vongMinh = new T.Mesh(new T.RingGeometry(0.42, 0.47, 32), den());
  vongMinh.rotation.x = -Math.PI / 2;
  nguoiDi.add(vongMinh);
  minh.position.y = caoDo(toi.u, toi.v);
  const vongDich = new T.Mesh(new T.RingGeometry(0.22, 0.32, 24), new T.MeshBasicMaterial({ color: '#000000', transparent: true, depthTest: false }));
  vongDich.rotation.x = -Math.PI / 2;
  vongDich.visible = false;
  vongDich.renderOrder = 2;
  canh.add(vongDich);
  tienDo(85);

  // ---------- máy quay đi theo ----------
  const quay = { goc: Math.PI + 0.2, ngang: 0.02, xa: 6.5 };
  let dich = null;
  let tinh = 0;
  let tienDoCuon = 0; // 0 → 1 theo tay cuộn (đã làm mượt)
  let cuonDich = 0;
  let dangO = false;
  const nhin = new T.Vector3();
  const viTri = new T.Vector3();
  const tiaChan = new T.Raycaster();
  const huongQuay = new T.Vector3();
  const doan = (x, a, b) => muot(kep((x - a) / (b - a))); // 0 trước a, 1 sau b
  const pha = (x, y, z) => x + (y - x) * z;
  const phaGoc = (x, y, z) => x + Math.atan2(Math.sin(y - x), Math.cos(y - x)) * z;
  const tanNua = (fov) => Math.tan((fov * Math.PI) / 360);
  // một tư thế: điểm ngắm t, hướng az, độ cao el, khoảng nhìn thấy theo chiều đứng (m), ống kính fov
  const tron_ = (A, B, k, w = k) => ({
    t: A.t.clone().lerp(B.t, w),
    az: phaGoc(A.az, B.az, k),
    el: pha(A.el, B.el, k),
    cao: Math.exp(pha(Math.log(A.cao), Math.log(B.cao), k)),
    fov: pha(A.fov, B.fov, k),
  });
  const tuThe = (x, tuDi) => {
    const ti = mayQuay.aspect;
    const dienThoai = ti < 1;
    const ra = doan(x, 0.42, 0.52); // lùi ra thấy cả mặt đứng
    const uTam = dienThoai ? 6 + 58 * kep(x / 0.5) : pha(16 + 36 * kep(x / 0.42), 37, ra);
    const rong = dienThoai ? 22 : pha(44, 96, ra);
    // mặt đất đặt ở khoảng 2/3 màn hình: điểm ngắm cao hơn sàn một phần sáu khung nhìn
    const ngang = { t: new T.Vector3(uTam, (rong / ti) * 0.17, -2), az: 0, el: 0, cao: rong / ti, fov: 7 };
    const bang = { t: new T.Vector3(37, 0, -2.6), az: dienThoai ? Math.PI / 2 : 0, el: 1.5697, cao: dienThoai ? 100 : 96 / ti, fov: 7 };
    if (x < 0.52) return ngang;
    if (x < 0.76) return tron_(ngang, bang, doan(x, 0.52, 0.68));
    const k = doan(x, 0.76, 1);
    const cao = Math.exp(pha(Math.log(bang.cao), Math.log(tuDi.cao), k));
    // điểm ngắm dời theo độ phóng, để người đi không tuột khỏi khung hình
    return tron_(bang, tuDi, k, kep((bang.cao - cao) / (bang.cao - tuDi.cao || 1)));
  };

  const nghieng = [0, 0];
  const nghiengMuot = [0, 0];
  // ---------- lọc nét: dựng cảnh ra ảnh đệm, rồi vẽ lại bằng mực ----------
  // alpha 1 = khối đặc (viền theo độ sâu, bóng thành nét gạch); 0,5 = tấm đã vẽ sẵn nét; 0 = nền giấy
  const dem = new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType, depthTexture: new T.DepthTexture(1, 1, T.FloatType) });
  const chuoi = (ma) => {
    const c = new T.Color(ma).convertLinearToSRGB();
    return new T.Vector3(c.r, c.g, c.b);
  };
  const loc = new T.ShaderMaterial({
    uniforms: {
      tMau: { value: dem.texture }, tSau: { value: dem.depthTexture }, uCo: { value: new T.Vector2(1, 1) }, uDiem: { value: 1 },
      uGan: { value: 0.3 }, uXa: { value: 1000 }, uGoc: { value: 0.001 }, uMo1: { value: 100 }, uMo2: { value: 900 },
      uGiay: { value: chuoi(GIAY) }, uMuc: { value: chuoi(MUC_DEN) },
    },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `
      uniform sampler2D tMau;
      uniform highp sampler2D tSau;
      uniform vec2 uCo;
      uniform float uDiem, uGan, uXa, uGoc, uMo1, uMo2;
      uniform vec3 uGiay, uMuc;
      varying vec2 vUv;
      float bam(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float nhieu(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(bam(i), bam(i + vec2(1.0, 0.0)), f.x), mix(bam(i + vec2(0.0, 1.0)), bam(i + vec2(1.0, 1.0)), f.x), f.y) - 0.5;
      }
      // nghịch đảo độ sâu: trên một mặt phẳng nó đổi đều theo màn hình, chỉ gãy ở mép và góc
      float sau(vec2 uv) {
        float d = textureLod(tSau, uv, 0.0).x;
        if (d >= 1.0) return 0.0;
        return (uXa - d * (uXa - uGan)) / (uGan * uXa);
      }
      // một họ nét gạch cách nhau k điểm ảnh
      float gach(float t, float k) {
        float f = abs(fract(t / k) - 0.5) * k;
        return 1.0 - smoothstep(0.3, 1.0, f);
      }
      void main() {
        vec4 mau = texture2D(tMau, vUv);
        if (mau.a > 0.15 && mau.a < 0.35) { gl_FragColor = vec4(pow(mau.rgb, vec3(0.4545)) * mix(vec3(1.0), uGiay, 0.6), 1.0); return; }
        vec2 px = vUv * uCo;
        vec2 p = px / uDiem;
        // nét hơi run như vẽ tay
        vec2 run = vec2(nhieu(p * 0.05), nhieu(p * 0.05 + 17.0)) * 1.6;
        // lấy mẫu đúng tâm điểm ảnh: lệch nửa điểm là mặt nền nghiêng bị loang
        vec2 uv = (floor(px + run * uDiem) + 0.5) / uCo;
        vec4 m = texture2D(tMau, uv);
        float c = sau(uv);
        if (c == 0.0 || m.a < 0.1) { gl_FragColor = vec4(0.0); return; }
        float sang = pow(max(dot(m.rgb, vec3(0.299, 0.587, 0.114)), 0.0), 0.4545);
        float muc = 0.0;
        if (m.a < 0.75) {
          muc = 1.0 - smoothstep(0.32, 0.97, sang);
        } else if (sang < 0.3) {
          muc = 1.0;
        } else {
          vec2 q = p + run * 1.4;
          if (sang < 0.84) muc = gach(q.x + q.y, 8.5) * mix(0.5, 0.75, smoothstep(0.84, 0.55, sang));
          if (sang < 0.58) muc = max(muc, gach(q.x + q.y + 4.25, 8.5) * 0.65);
          if (sang < 0.44) muc = max(muc, gach(q.x - q.y, 8.5) * 0.6);
          float e = 0.0;
          for (int i = 0; i < 4; i++) {
            vec2 h = i == 0 ? vec2(1.0, 0.0) : i == 1 ? vec2(0.0, 1.0) : i == 2 ? vec2(1.0, 1.0) : vec2(1.0, -1.0);
            vec2 o = h * max(1.0, floor(uDiem * 0.75 + 0.5)) / uCo;
            float r = (2.0 * c - sau(uv - o) - sau(uv + o)) / c;
            // dương: mép vật ở gần hoặc góc lồi; âm mà nhỏ: góc lõm
            e = max(e, smoothstep(uGoc * 0.7, uGoc * 2.2, r));
            if (r < 0.0 && r > -uGoc * 30.0) e = max(e, smoothstep(uGoc * 0.9, uGoc * 2.8, -r) * 0.8);
          }
          // đường bao ngoài đậm hơn
          for (int i = 0; i < 2; i++) {
            vec2 o = (i == 0 ? vec2(1.0, 0.0) : vec2(0.0, 1.0)) * max(2.0, floor(uDiem * 1.5 + 0.5)) / uCo;
            e = max(e, smoothstep(0.05, 0.12, (2.0 * c - sau(uv - o) - sau(uv + o)) / c));
          }
          e *= 1.0 - 0.7 * smoothstep(uMo1, uMo2, 1.0 / c);
          muc = max(muc, e);
        }
        gl_FragColor = vec4(mix(uGiay, uMuc, clamp(muc, 0.0, 1.0)), 1.0);
      }`,
    depthTest: false,
    depthWrite: false,
    blending: T.NoBlending,
  });
  const canhLoc = new T.Scene();
  canhLoc.add(new T.Mesh(new T.PlaneGeometry(2, 2), loc));
  const mayLoc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const veMuc = () => {
    loc.uniforms.uGan.value = mayQuay.near;
    loc.uniforms.uXa.value = mayQuay.far;
    loc.uniforms.uGoc.value = (2 * tanNua(mayQuay.fov) * 0.75) / (canvas.clientHeight || innerHeight);
    loc.uniforms.uMo1.value = canh.fog.near;
    loc.uniforms.uMo2.value = canh.fog.far;
    may.setRenderTarget(dem);
    may.render(canh, mayQuay);
    may.setRenderTarget(null);
    may.render(canhLoc, mayLoc);
  };

  const khung = () => {
    const r = canvas.clientWidth || innerWidth;
    const c = canvas.clientHeight || innerHeight;
    may.setSize(r, c, false);
    const co = may.getDrawingBufferSize(loc.uniforms.uCo.value);
    dem.setSize(co.x, co.y);
    loc.uniforms.uDiem.value = co.x / r;
    mayQuay.aspect = r / c;
    mayQuay.updateProjectionMatrix();
  };

  const di = (du, dv) => {
    // trượt dọc theo vật cản thay vì đứng khựng
    if (!vuong(toi.u + du, toi.v + dv)) {
      toi.u += du;
      toi.v += dv;
    } else if (du && !vuong(toi.u + du, toi.v)) toi.u += du;
    else if (dv && !vuong(toi.u, toi.v + dv)) toi.v += dv;
    else return false;
    return true;
  };

  // ---------- mặt cắt: xẻ ngang công trình ngay chỗ người đang đứng ----------
  const matCat = new T.Plane(new T.Vector3(-1, 0, 0), 1e5);
  may.clippingPlanes = [matCat];
  const catNhom = nhom();
  let catDich = 0;
  let catTien = 0;
  let catU = 20;
  // các khoảng v mà một đa giác trên mặt bằng bị mặt phẳng u cắt qua
  const khoangCat = (q, u) => {
    const ds = [];
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      const [a, b] = q[i];
      const [c, d] = q[j];
      if (a > u !== c > u) ds.push(b + ((d - b) * (u - a)) / (c - a));
    }
    ds.sort((x, y) => x - y);
    const kq = [];
    for (let i = 0; i + 1 < ds.length; i += 2) kq.push([ds[i], ds[i + 1]]);
    return kq;
  };
  const truKhoang = (ds, bo) =>
    bo.reduce((con, [c, d]) => con.flatMap(([a, b]) => (d <= a || c >= b ? [[a, b]] : [[a, c], [d, b]].filter(([x, y]) => y - x > 0.01))), ds);
  const nuocCat = chatNuoc({ map: vanRieng(1 / 24, 1 / 10), fog: false });
  const vachNuoc = chatNuoc({ color: '#5b93ad', fog: false });
  const taoCat = (u) => {
    catNhom.children.forEach((o) => o.geometry.dispose());
    catNhom.clear();
    const mang = (diem, mau, lui) => {
      const g = new T.ShapeGeometry(new T.Shape(diem.map(([v, y]) => new T.Vector2(v, y))));
      g.rotateY(Math.PI / 2); // trục v của hình → +v
      const m = new T.Mesh(g, typeof mau === 'string' ? new T.MeshBasicMaterial({ color: mau, side: T.DoubleSide, fog: false }) : mau);
      m.position.x = u - lui;
      catNhom.add(m);
    };
    const chuNhat = (v1, v2, y1, y2, mau, lui) => mang([[v1, y1], [v2, y1], [v2, y2], [v1, y2]], mau, lui);
    const nen_ = [];
    for (let v = -80; v <= 60; v += 0.25) nen_.push([v, yDat(v)]);
    mang([[-80, -60], ...nen_, [60, -60]], '#ffffff', 0.006);
    // đất bị cắt: vạch đen đậm ở mặt đất, bên dưới gạch chéo
    mang([...nen_, ...nen_.slice().reverse().map(([v, y]) => [v, y - 1.5])], '#999999', 0.0055);
    mang([...nen_, ...nen_.slice().reverse().map(([v, y]) => [v, y - 0.13])], '#000000', 0.005);
    // nước: đường mặt nước và vài nét ngang ngắn dần
    const bo = nen_.filter(([v, y]) => y < NUOC_THUONG && v < -20);
    const vBo = bo[bo.length - 1][0] + 0.2;
    mang([[-80, NUOC_THUONG], [vBo, NUOC_THUONG], ...bo.slice().reverse()], nuocCat, 0.004);
    chuNhat(-80, vBo, NUOC_THUONG - 0.04, NUOC_THUONG + 0.04, vachNuoc, 0.0035);
    [[0.4, 0.8], [0.8, 2.4], [1.2, 1.2], [1.6, 3.4]].forEach(([sauXuong, lui_]) => {
      for (let v = vBo - lui_; v > -48; v -= 3.4) chuNhat(v - 1.7, v, NUOC_THUONG - sauXuong - 0.025, NUOC_THUONG - sauXuong + 0.025, vachNuoc, 0.003);
    });
    khoangCat(SAN, u).forEach(([a, b]) => chuNhat(a, b, -0.3, 0.02, '#000000', 0.0028));
    const lo_ = dl.lo.flatMap((q) => khoangCat(q, u));
    truKhoang(khoangCat(dl.mai, u), lo_).forEach(([a, b]) => chuNhat(a, b, 3.58, 3.84, '#000000', 0.0025));
    dl.tuong.forEach((q) => khoangCat(q, u).forEach(([a, b]) => chuNhat(a - 0.03, b + 0.03, 0, 2.72, '#000000', 0.002)));
    dl.kinh.forEach((q) => khoangCat(q, u).forEach(([a, b]) => chuNhat(a - 0.02, b + 0.02, 0, 3.58, '#000000', 0.002)));
    dl.cot.filter(([a]) => Math.abs(a - u) < 1.2).forEach(([, v]) => chuNhat(v - 0.06, v + 0.06, 0, 3.62, '#000000', 0.001));
  };
  const xemCat = new T.Vector3();
  const chieu = new T.Vector3();

  // lenh: { toi: -1..1 (tiến), ngang: -1..1 (phải), chay: true/false }
  const ve = (dt, lenh) => {
    let quang = 0;
    tienDoCuon += (cuonDich - tienDoCuon) * Math.min(1, dt * 5);
    if (cuonDich >= 1 && tienDoCuon > 0.997) tienDoCuon = 1;
    const bia = !dangO; // chưa bấm Vào: công trình dựng đủ, làm nền cho bìa
    const x = bia ? 1 : tienDoCuon;
    const dangDi = !bia && x >= 1;
    if (!dangDi) catDich = catTien = 0;
    catTien += Math.sign(catDich - catTien) * Math.min(Math.abs(catDich - catTien), dt / 1.4);
    const mc = catTien * catTien * (3 - 2 * catTien);
    if (catDich) dich = null;
    if (dangDi && lenh && !catTien) {
      let du = 0;
      let dv = 0;
      let toc = lenh.chay ? 8 : 4;
      if (lenh.toi || lenh.ngang) {
        dich = null;
        const c = Math.cos(quay.goc);
        const s = Math.sin(quay.goc);
        du = c * lenh.toi + s * lenh.ngang;
        dv = s * lenh.toi - c * lenh.ngang;
        const d = Math.hypot(du, dv);
        toc *= Math.min(1, d);
        du /= d || 1;
        dv /= d || 1;
      } else if (dich) {
        du = dich[0] - toi.u;
        dv = dich[1] - toi.v;
        const d = Math.hypot(du, dv);
        if (d < 0.2) dich = null;
        du /= d || 1;
        dv /= d || 1;
        toc = d > 14 ? 8 : 4;
        if (!dich) du = dv = 0;
      }
      if (du || dv) {
        const truocU = toi.u;
        const truocV = toi.v;
        di(du * toc * dt, dv * toc * dt);
        quang = Math.hypot(toi.u - truocU, toi.v - truocV);
        if (dich) {
          tinh = quang < toc * dt * 0.2 ? tinh + dt : 0;
          if (tinh > 0.6) dich = null;
        }
        if (quang > 0.001) {
          const moi = Math.atan2(toi.v - truocV, toi.u - truocU);
          const lech = Math.atan2(Math.sin(moi - toi.huong), Math.cos(moi - toi.huong));
          toi.huong += lech * Math.min(1, dt * 12);
        }
      }
    }
    vongDich.visible = !!dich;
    minh.buoc(toi.u, toi.v, toi.huong, quang, dt);
    vongMinh.position.set(toi.u, minh.position.y + 0.04, -toi.v);
    khachDao.forEach((k) => {
      let buoc = k.toc * dt;
      const t = k.s / k.dai;
      const u = k.a[0] + (k.b[0] - k.a[0]) * t;
      const v = k.a[1] + (k.b[1] - k.a[1]) * t;
      // đứng chờ nếu người xem chắn ngay trước mặt
      if (Math.hypot(u - toi.u, v - toi.v) < 0.9) buoc = 0;
      k.s += buoc * k.chieu;
      if (k.s > k.dai || k.s < 0) {
        k.chieu *= -1;
        k.s = kep(k.s, 0, k.dai);
      }
      const huong = Math.atan2((k.b[1] - k.a[1]) * k.chieu, (k.b[0] - k.a[0]) * k.chieu);
      k.g.buoc(u, v, huong, buoc, dt);
    });

    // máy quay: ngang tầm người, sau lưng; không bao giờ cao quá 3 m nên không xuyên qua mái (trần 3,6 m)
    const y = minh.position.y;
    const c = Math.cos(quay.ngang);
    nhin.set(toi.u, y + 1.6, -toi.v);
    viTri.set(toi.u - Math.cos(quay.goc) * quay.xa * c, y + 1.6 + Math.sin(quay.ngang) * quay.xa, -(toi.v - Math.sin(quay.goc) * quay.xa * c));
    viTri.y = Math.min(3.0, Math.max(viTri.y, caoDo(viTri.x, -viTri.z) + 0.5));
    // các lớp dựng dần theo tay cuộn
    cotNhom.children.forEach((c) => {
      const k = doan(x, 0.02 + (0.27 * (c.position.x + 6)) / 82, 0.08 + (0.27 * (c.position.x + 6)) / 82);
      c.visible = k > 0.001;
      c.scale.y = Math.max(0.001, k);
      const day = 1 + 1.6 * (doan(x, 0.56, 0.68) - doan(x, 0.78, 0.9)); // nhìn mặt bằng thì chấm cột đậm hơn
      c.scale.x = c.scale.z = day;
    });
    const moc = doan(x, 0.2, 0.33);
    trongNha.visible = moc > 0.001;
    trongNha.scale.y = Math.max(0.001, moc);
    nguoiNha.visible = moc > 0.95;
    const ha = doan(x, 0.3, 0.42);
    mai.visible = ha > 0.001;
    mai.position.y = (1 - ha) * 30;
    const moMai = 1 - doan(x, 0.58, 0.67) + doan(x, 0.8, 0.9); // mái mở ra khi xem mặt bằng
    vatMai.opacity = kep(moMai);
    if (vatMai.transparent !== vatMai.opacity < 0.99) {
      vatMai.transparent = vatMai.opacity < 0.99;
      vatMai.needsUpdate = true;
    }
    vatMai.depthWrite = !vatMai.transparent;
    vienMai.opacity = vatMai.opacity;
    thanMai.castShadow = false;
    mai.visible = mai.visible && vatMai.opacity > 0.01;
    coTD.visible = ha > 0.001;
    coTD.scale.y = Math.max(0.001, ha);
    nen.visible = x < 0.575;
    nen.position.y = -40.3 - doan(x, 0.52, 0.57) * 90;
    canhQuan.visible = x > 0.765;
    canhQuan.position.y = -(1 - doan(x, 0.77, 0.93)) * 40;
    nguoiDi.visible = x > 0.86;
    // nhìn mặt bằng thì tường tô đen đúng lối bản vẽ
    const moTuong = 1 - (doan(x, 0.56, 0.66) - doan(x, 0.78, 0.88));
    tuongDac.forEach((l) => l.material.color.setScalar(moTuong));

    // máy quay
    const fovDi = mayQuay.aspect < 1 ? 70 : 58;
    const lech = viTri.clone().sub(nhin);
    const xaDi = lech.length();
    const tuDi = { t: nhin.clone(), az: Math.atan2(lech.x, lech.z), el: Math.asin(lech.y / xaDi), cao: 2 * xaDi * tanNua(fovDi), fov: fovDi };
    let xaMay = xaDi;
    if (bia) {
      nghiengMuot[0] += (nghieng[0] - nghiengMuot[0]) * Math.min(1, dt * 2.5);
      nghiengMuot[1] += (nghieng[1] - nghiengMuot[1]) * Math.min(1, dt * 2.5);
      const doc = mayQuay.aspect < 1;
      const g = doc ? { p: [88, 5, 22], t: [52, 5.5, -2], fov: 54 } : { p: [64, 5, 24], t: [40, 6, -2], fov: 38 };
      mayQuay.position.set(g.p[0] + Math.sin(gio.value * 0.11) * 0.8 + nghiengMuot[0] * 1.4, g.p[1] + nghiengMuot[1] * -0.5, g.p[2]);
      mayQuay.lookAt(g.t[0], g.t[1], g.t[2]);
      mayQuay.fov = g.fov;
      xaMay = mayQuay.position.distanceTo(chieu.set(g.t[0], g.t[1], g.t[2]));
    } else if (dangDi) {
      mayQuay.position.copy(viTri);
      mayQuay.lookAt(nhin);
      mayQuay.fov = fovDi;
    } else {
      const s = tuThe(x, tuDi);
      xaMay = s.cao / (2 * tanNua(s.fov));
      mayQuay.position.set(Math.sin(s.az) * Math.cos(s.el), Math.sin(s.el), Math.cos(s.az) * Math.cos(s.el)).multiplyScalar(xaMay).add(s.t);
      mayQuay.lookAt(s.t);
      mayQuay.fov = s.fov;
    }
    mayQuay.near = Math.max(0.3, xaMay - 250);
    mayQuay.far = xaMay + 1600;
    canh.fog.near = bia ? 60 : xaMay + 190;
    canh.fog.far = bia ? 620 : xaMay + 950;
    matCat.constant = 1e5;
    catNhom.visible = false;
    if (mc > 0) {
      // lùi ra thật xa, ống kính hẹp, để hình gần như một bản vẽ mặt cắt
      const doc = mayQuay.aspect < 1;
      const rongCat = doc ? 26 : 48;
      const vGiua = doc ? 1 : -7;
      const XA = 90;
      xemCat.set(catU, doc ? 10 : 2.4, -vGiua);
      mayQuay.position.set(catU + XA, xemCat.y, xemCat.z).sub(viTri).multiplyScalar(mc).add(viTri);
      xemCat.sub(nhin).multiplyScalar(mc).add(nhin);
      mayQuay.lookAt(xemCat);
      const fovCat = (2 * Math.atan(rongCat / mayQuay.aspect / 2 / XA) * 180) / Math.PI;
      mayQuay.fov = fovDi + (fovCat - fovDi) * mc;
      mayQuay.near = 1;
      mayQuay.far = 2400;
      canh.fog.near = 260;
      canh.fog.far = 1100;
      const tu = Math.max(viTri.x, catU) + 1;
      matCat.constant = tu + (catU - tu) * mc;
      catNhom.visible = mc > 0.96;
    }
    mayQuay.updateProjectionMatrix();
    if (bia) nhat.value.set(18, 130);
    else if (dangDi) nhat.value.set(12, 95).lerp(new T.Vector2(92, 175), mc);
    else nhat.value.set(xaMay - 40, xaMay + 70);
    // tường lau nào chắn giữa người và máy quay thì mờ đi, máy quay vẫn đứng yên
    huongQuay.subVectors(mayQuay.position, nhin);
    tiaChan.far = dangDi && !mc ? huongQuay.length() : 0;
    tiaChan.set(nhin, huongQuay.normalize());
    const chan_ = new Set(tiaChan.intersectObjects(tuongDac, false).map((h) => h.object));
    tuongDac.forEach((l) => {
      const m = l.material;
      m.opacity += ((chan_.has(l) ? 0.18 : 1) - m.opacity) * Math.min(1, dt * 9 || 1);
      const mo = m.opacity < 0.98;
      if (m.transparent !== mo) {
        m.transparent = mo;
        m.depthWrite = !mo;
        m.needsUpdate = true;
      }
    });
    huongQuay.negate(); // từ đây: hướng từ máy quay tới người
    xaNguoi.value = dangDi && !mc ? mayQuay.position.distanceTo(nhin) : 0;
    gio.value += dt;
    const s_ = phuTuyet.value + Math.sign(tuyetDich - phuTuyet.value) * Math.min(Math.abs(tuyetDich - phuTuyet.value), dt / 3);
    phuTuyet.value = s_;
    canvas.parentElement.style.backgroundColor = '#' + mauNen.copy(NEN_GIAY).lerp(NEN_TUYET, s_).getHexString();
    canh.fog.near -= 70 * s_;
    canh.fog.far -= 180 * s_;
    anhSangTroi.intensity = 1.65 + 0.35 * s_; // tuyết phủ thì bớt nét gạch bóng
    nang.intensity = 1.7;
    bang.visible = s_ > 0.01;
    bang.material.opacity = s_;
    truotBang.forEach((k) => {
      k.g.visible = dangDi && s_ > 0.55;
      if (!k.g.visible) return;
      k.a += k.w * dt;
      k.g.buoc(k.u + Math.cos(k.a) * k.r, k.v + Math.sin(k.a) * k.r, k.a + (Math.sign(k.w) * Math.PI) / 2, Math.abs(k.w) * k.r * dt * 0.45, dt, NUOC_THUONG + 0.04);
    });
    bongTuyet.visible = dangDi && s_ > 0.01;
    if (bongTuyet.visible) {
      vatBong.size = 0.11 * Math.min(1, s_ * 1.3);
      const cx = nhin.x;
      const cz = nhin.z;
      for (let i = 0; i < soBong; i++) {
        const j = i * 3;
        bongVt[j] += Math.sin(gio.value * 0.8 + i) * dt * 0.35;
        bongVt[j + 1] -= dt * (0.9 + (i % 7) * 0.11);
        // giữ tuyết quanh người xem
        if (bongVt[j] - cx > 24) bongVt[j] -= 48;
        else if (bongVt[j] - cx < -24) bongVt[j] += 48;
        if (bongVt[j + 2] - cz > 24) bongVt[j + 2] -= 48;
        else if (bongVt[j + 2] - cz < -24) bongVt[j + 2] += 48;
        // chạm đất, hoặc đậu lại trên mái, thì rơi lại từ trên cao
        const y = bongVt[j + 1];
        const gan_ = (bongVt[j] - mayQuay.position.x) ** 2 + (y - mayQuay.position.y) ** 2 + (bongVt[j + 2] - mayQuay.position.z) ** 2 < 7;
        if (gan_ || y < -4.5 || (y < 3.75 && y > 3.4 && trongDaGiac(dl.mai, bongVt[j], -bongVt[j + 2]))) bongVt[j + 1] = trong(9, 15);
      }
      hinhBong.attributes.position.needsUpdate = true;
    }
    if (s_ < 0.5) vanNuoc.offset.x += dt * 0.003;
    nguoiNha.children.forEach((s) => {
      if (!dangDi || mc) return (s.visible = true);
      const d_ = s.position.clone().setY(s.position.y + 1).sub(mayQuay.position);
      const truoc = d_.dot(huongQuay); // huongQuay: hướng từ máy quay tới người đi
      s.visible = !(truoc > 0 && truoc < xaDi - 0.8 && d_.addScaledVector(huongQuay, -truoc).length() < 0.9);
    });
    if (dangDi)
      cotNhom.children.forEach((c) => {
        c.visible = mc > 0 || Math.hypot(c.position.x - mayQuay.position.x, c.position.z - mayQuay.position.z) > 2.4;
      });
    bangBai.visible = x > 0.86;
    bangBai.children.forEach((g) => {
      const d_ = g.position.clone().setY(g.position.y + 1.4).sub(mayQuay.position);
      const truoc = d_.dot(huongQuay);
      g.visible = !(dangDi && !mc && truoc > 0 && truoc < xaDi - 1 && d_.addScaledVector(huongQuay, -truoc).length() < 1.1);
    });
    // bảng bài gần người xem nhất
    let bai = -1;
    if (dangDi && !mc) {
      let gan = 3.6;
      bang_.forEach(({ u, v }, i) => {
        const d = Math.hypot(u - toi.u, v - toi.v);
        if (d < gan) (gan = d), (bai = i);
      });
    }
    bang_.forEach((b, i) => {
      b.matVai.map = i === bai ? b.vaiMau : b.vaiXam;
      b.matHop.map = i === bai ? b.hopMau : b.hopXam;
    });
    veMuc();
    return { p: bia ? 0 : x, di: dangDi, bai, cat: mc, bia };
  };

  const tiaBam = new T.Raycaster();
  khung();
  ve(0);
  tienDo(100);

  return {
    ve,
    khung,
    // con trỏ rê trên bìa thì máy quay nghiêng theo một chút (-1..1)
    nghieng: (x, y) => {
      nghieng[0] = x;
      nghieng[1] = y;
    },
    vao: (ngay) => {
      dangO = true;
      cuonDich = ngay ? 1 : 0.07;
      if (ngay) tienDoCuon = 1;
    },
    cuon: (them) => {
      if (dangO) cuonDich = kep(cuonDich + them);
      if (cuonDich > 0.985) cuonDich = 1; // gần hết thì vào luôn đoạn đi dạo
    },
    tuyet: (bat) => (tuyetDich = bat ? 1 : 0),
    cat: (bat) => {
      if (bat && !catTien) {
        catU = toi.u > 1 && toi.u < 72 ? toi.u + 0.4 : 20;
        taoCat(catU);
      }
      catDich = bat ? 1 : 0;
    },
    lai: () => {
      catDich = catTien = 0;
      tuyetDich = phuTuyet.value = 0;
      dangO = false;
      tienDoCuon = cuonDich = 0;
      dich = null;
      Object.assign(toi, { u: 84, v: -2.2, huong: Math.PI });
      Object.assign(quay, { goc: Math.PI + 0.2, ngang: 0.02, xa: 6.5 });
    },
    xoay: (dx, dy) => {
      quay.goc += dx;
      quay.ngang = kep(quay.ngang + dy, -0.2, 0.35);
    },
    gan: (heSo) => (quay.xa = kep(quay.xa * heSo, 2.5, 16)),
    // bấm xuống đất: toạ độ -1..1 trên màn hình
    bam: (x, y) => {
      tiaBam.setFromCamera(new T.Vector2(x, y), mayQuay);
      if (catDich) return;
      // chạm vào bảng bài thì đi tới đứng trước bảng
      const bg = tiaBam.intersectObjects(bangBai.children, true).find((o) => o.object.userData.bai !== undefined);
      if (bg) {
        const b = bang_[bg.object.userData.bai];
        dich = [b.u + (toi.u < b.u ? -2.1 : 2.1), b.v + 0.95]; // đứng chếch sang bên cho người không che bảng
        tinh = 0;
        vongDich.position.set(dich[0], caoDo(dich[0], dich[1]) + 0.05, -dich[1]);
        return;
      }
      const h = tiaBam.intersectObjects(matDi, false)[0];
      if (!h) return;
      dich = [h.point.x, -h.point.z];
      tinh = 0;
      vongDich.position.set(h.point.x, h.point.y + 0.05, h.point.z);
    },
  };
}
