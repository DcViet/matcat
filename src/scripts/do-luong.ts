// Ghi sự kiện đo lường. Trang KHÔNG tự thêm công cụ theo dõi nào: hàm này chỉ chuyển sự kiện cho công cụ
// đã được chủ trang cài sẵn (Google Analytics, Plausible, Umami), và phát một CustomEvent 'matcat:su-kien'.
// Không gửi tên người, email, nội dung bình luận hay chữ người đọc gõ vào ô tìm kiếm.
type DuLieu = Record<string, string | number | boolean>;

export function ghiSuKien(ten: string, duLieu: DuLieu = {}) {
  const w = window as any;
  try {
    if (typeof w.gtag === 'function') w.gtag('event', ten, duLieu);
    else if (typeof w.plausible === 'function') w.plausible(ten, { props: duLieu });
    else if (w.umami?.track) w.umami.track(ten, duLieu);
    document.dispatchEvent(new CustomEvent('matcat:su-kien', { detail: { ten, duLieu } }));
  } catch {
    // đo lường hỏng không được làm hỏng trang
  }
}
