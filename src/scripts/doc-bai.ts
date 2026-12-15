// Công cụ đọc ở trang bài: thanh tiến độ, lưu bài, đọc tiếp, cỡ chữ, ban đêm, phóng to hình, đo lường.
import { docKho, ghiKho, docTuy, ghiTuy, XONG } from './ca-nhan';
import { ghiSuKien } from './do-luong';

const bai = document.querySelector<HTMLElement>('.bai2');
if (bai) {
  const tin = JSON.parse(bai.dataset.bai!) as { u: string; t: string; k: string };
  const nhan = JSON.parse(bai.dataset.nhan!) as Record<string, string>;
  const than = bai.querySelector<HTMLElement>('.than-bai')!;
  const anhBia = bai.querySelector<HTMLImageElement>('.bai2-bia img')?.getAttribute('src') ?? undefined;
  const muc = { ...tin, a: anhBia };
  ghiSuKien('article_view', { bai: tin.u });

  // ---- Thanh tiến độ và vị trí đang đọc ----
  const thanh = document.querySelector<HTMLElement>('.tien-do-doc span');
  const daBao = { nua: false, het: false };
  const phanTram = () => {
    const r = than.getBoundingClientRect();
    return Math.max(0, Math.min(100, Math.round(((window.innerHeight - r.top) / r.height) * 100)));
  };
  const truoc = docKho().doc[tin.u]?.pt ?? 0;
  ghiKho((k) => (k.doc[tin.u] = { ...muc, luc: Date.now(), pt: truoc }));
  let hen = 0;
  const cuon = () => {
    const pt = phanTram();
    if (thanh) thanh.style.width = `${pt}%`;
    if (window.scrollY < 40) return; // mới mở trang thì chưa tính là đã đọc
    if (pt >= 50 && !daBao.nua) {
      daBao.nua = true;
      ghiSuKien('article_read_50', { bai: tin.u });
    }
    if (pt >= XONG && !daBao.het) {
      daBao.het = true;
      ghiSuKien('article_read_complete', { bai: tin.u });
    }
    window.clearTimeout(hen);
    hen = window.setTimeout(() => {
      const kho = ghiKho((k) => (k.doc[tin.u] = { ...muc, luc: Date.now(), pt: Math.max(pt, k.doc[tin.u]?.pt ?? 0) }));
      if (pt >= XONG) {
        for (const [id, c] of Object.entries(kho.theo)) {
          if (c.bai.includes(tin.u) && c.bai.every((u) => (kho.doc[u]?.pt ?? 0) >= XONG)) ghiSuKien('collection_complete', { cam_nang: id });
        }
      }
    }, 400);
  };
  window.addEventListener('scroll', cuon, { passive: true });
  cuon();

  // ---- Đọc tiếp chỗ lần trước ----
  const hopTiep = than.querySelector<HTMLElement>('.doc-tiep-cho')!;
  if (truoc > 12 && truoc < XONG && !location.hash) {
    hopTiep.hidden = false;
    hopTiep.querySelector('span')!.textContent = nhan.doc.replace('-1', String(truoc));
    hopTiep.querySelector('[data-doc-tiep]')!.addEventListener('click', () => {
      const y = than.getBoundingClientRect().top + window.scrollY + (than.offsetHeight * truoc) / 100 - window.innerHeight;
      hopTiep.hidden = true;
      window.scrollTo({ top: Math.max(0, y) });
    });
    hopTiep.querySelector('[data-bo-qua]')!.addEventListener('click', () => (hopTiep.hidden = true));
  }

  // ---- Mục lục thu gọn trên màn hình hẹp ----
  const ml = bai.querySelector<HTMLDetailsElement>('.muc-luc');
  if (ml && window.matchMedia('(max-width: 959px)').matches) ml.open = false;

  // ---- Lưu bài, cỡ chữ, ban đêm ----
  const cong = bai.querySelector<HTMLElement>('.cong-cu-doc')!;
  cong.hidden = false;
  const nutLuu = cong.querySelector<HTMLButtonElement>('[data-luu]')!;
  const veLuu = () => {
    const co = Boolean(docKho().luu[tin.u]);
    nutLuu.setAttribute('aria-pressed', String(co));
    nutLuu.textContent = co ? nhan.daLuu : nhan.luu;
  };
  nutLuu.addEventListener('click', () => {
    const co = Boolean(docKho().luu[tin.u]);
    ghiKho((k) => {
      if (co) delete k.luu[tin.u];
      else k.luu[tin.u] = { ...muc, luc: Date.now() };
    });
    if (!co) ghiSuKien('article_bookmark', { bai: tin.u });
    veLuu();
  });
  veLuu();

  const NAC = [0.9, 1, 1.12, 1.25];
  cong.querySelectorAll<HTMLButtonElement>('[data-co]').forEach((n) =>
    n.addEventListener('click', () => {
      const nay = docTuy().co ?? 1;
      const i = Math.max(0, Math.min(NAC.length - 1, NAC.indexOf(nay) + Number(n.dataset.co)));
      document.documentElement.style.setProperty('--co-doc', String(NAC[i]));
      ghiTuy({ co: NAC[i] });
    }),
  );
  const nutDem = cong.querySelector<HTMLButtonElement>('[data-dem]')!;
  nutDem.setAttribute('aria-pressed', String(Boolean(docTuy().dem)));
  nutDem.addEventListener('click', () => {
    const dem = !docTuy().dem;
    ghiTuy({ dem });
    if (dem) document.documentElement.dataset.dem = '1';
    else delete document.documentElement.dataset.dem;
    nutDem.setAttribute('aria-pressed', String(dem));
  });

  // ---- Phóng to hình và bản vẽ ----
  const hop = document.querySelector<HTMLDialogElement>('.xem-hinh')!;
  const hinhTo = hop.querySelector('img')!;
  bai.querySelectorAll<HTMLImageElement>('.than-bai img, img.phong-duoc').forEach((img) => {
    if (img.closest('a, .so-sanh')) return;
    img.tabIndex = 0;
    img.setAttribute('role', 'button');
    img.setAttribute('aria-label', `${nhan.phongTo}: ${img.alt}`);
    const mo = () => {
      hinhTo.src = img.dataset.goc ?? img.currentSrc ?? img.src;
      hinhTo.alt = img.alt;
      hop.showModal();
    };
    img.addEventListener('click', mo);
    img.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        mo();
      }
    });
  });
  hop.addEventListener('click', (e) => {
    if (e.target === hop) hop.close();
  });

  // ---- Trước/sau: thanh kéo cho khối .so-sanh ----
  bai.querySelectorAll<HTMLElement>('.so-sanh').forEach((s) => {
    const keo = document.createElement('input');
    keo.type = 'range';
    keo.min = '0';
    keo.max = '100';
    keo.value = '50';
    keo.setAttribute('aria-label', s.dataset.nhan ?? 'Trước / sau');
    keo.addEventListener('input', () => s.style.setProperty('--cat', `${keo.value}%`));
    s.classList.add('chay');
    s.append(keo);
  });
}

// Bài liên quan được bấm.
document.querySelectorAll('.doc-them a.phu-kin').forEach((a) =>
  a.addEventListener('click', () => ghiSuKien('related_article_click', { toi: a.getAttribute('href') ?? '' })),
);

// Sơ đồ trong bài hiện dần từ trái sang phải khi cuộn tới, như nét bút kéo qua mặt cắt.
// Không có JavaScript, hoặc người đọc chọn giảm chuyển động: sơ đồ hiện nguyên.
const giam = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const hinh = document.querySelectorAll<HTMLImageElement>('.than-bai img[src$=".svg"]');
if (!giam && 'IntersectionObserver' in window && hinh.length > 0) {
  const theoDoi = new IntersectionObserver(
    (cacMuc) => {
      for (const m of cacMuc) {
        if (m.isIntersecting) {
          (m.target as HTMLElement).querySelector('img')?.classList.add('da-hien');
          theoDoi.unobserve(m.target);
        }
      }
    },
    { threshold: 0.35 },
  );
  hinh.forEach((h) => {
    h.classList.add('ve-net');
    // Quan sát khung chứa, vì chính ảnh đang bị cắt về 0 nên trình duyệt coi là chưa vào màn hình.
    theoDoi.observe(h.parentElement ?? h);
  });
}
