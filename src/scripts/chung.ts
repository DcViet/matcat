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
