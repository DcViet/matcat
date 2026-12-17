// Chạy trên mọi trang: menu Khám phá, đăng ký tin, tải tài liệu.
import { ghiSuKien } from './do-luong';

const menu = document.querySelector<HTMLDetailsElement>('.kham-pha');
if (menu) {
  document.addEventListener('click', (e) => {
    if (menu.open && !menu.contains(e.target as Node)) menu.open = false;
  });
  menu.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.open) {
      menu.open = false;
      menu.querySelector('summary')?.focus();
    }
  });
  menu.addEventListener('focusout', (e) => {
    if (e.relatedTarget && !menu.contains(e.relatedTarget as Node)) menu.open = false;
  });
  menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => (menu.open = false)));
}

document.querySelectorAll('.dang-ky form').forEach((f) => f.addEventListener('submit', () => ghiSuKien('newsletter_signup_submit')));
document.addEventListener('click', (e) => {
  if ((e.target as HTMLElement).closest?.('a[download]')) ghiSuKien('download_resource');
});

// Hiệu ứng khi cuộn. Người đã tắt chuyển động trên máy thì giữ trang đứng yên.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  // Thẻ bài và ảnh nằm dưới màn hình hiện lên nhẹ nhàng khi cuộn tới.
  if ('IntersectionObserver' in window) {
    const nhin = new IntersectionObserver(
      (ds) =>
        ds.forEach((m) => {
          if (!m.isIntersecting) return;
          m.target.classList.remove('cho-hien');
          nhin.unobserve(m.target);
        }),
      { rootMargin: '0px 0px -40px 0px' },
    );
    document.querySelectorAll<HTMLElement>('main .the-bai, main .xoe, main .nguoi-viet').forEach((el) => {
      if (el.closest('.xoe') && !el.classList.contains('xoe')) return;
      if (el.getBoundingClientRect().top < innerHeight) return;
      el.classList.add('hieu-ung', 'cho-hien');
      nhin.observe(el);
    });
  }

  // Đầu trang ẩn khi cuộn xuống, hiện lại khi cuộn lên.
  const dau = document.querySelector<HTMLElement>('.dau-trang');
  if (dau) {
    const goc = document.documentElement;
    let truoc = scrollY;
    const dat = (an: boolean) => {
      dau.classList.toggle('an', an);
      goc.style.setProperty('--cao-dau-hien', an ? '0px' : `${dau.offsetHeight}px`);
    };
    addEventListener(
      'scroll',
      () => {
        const y = scrollY;
        if (y < dau.offsetHeight) dat(false);
        else if (Math.abs(y - truoc) < 8) return;
        else dat(y > truoc && !dau.contains(document.activeElement) && !menu?.open);
        dau.classList.toggle('noi', y > 0);
        truoc = y;
      },
      { passive: true },
    );
    dau.addEventListener('focusin', () => dat(false));
  }
}
