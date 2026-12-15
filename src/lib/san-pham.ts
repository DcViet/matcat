// Sản phẩm số (chuẩn bị cho sau này). Chưa hiện gì trên trang khi cờ tinhNang.sanPham còn false.
// Không điền giá, đường dẫn mua hay đánh giá giả: chỉ thêm khi sản phẩm có thật.
import SITE from '../cauhinh-site.json';
import DU_LIEU from '../data/san-pham.json';

export type SanPham = {
  id: string;
  title: { vi: string; en: string };
  description: { vi: string; en: string };
  category: string;
  cover?: string;
  preview?: string;
  price?: number;
  currency?: string;
  language: ('vi' | 'en')[];
  relatedArticles: string[]; // "khu/slug"
  status: 'draft' | 'coming-soon' | 'available';
  downloadUrl?: string;
  purchaseUrl?: string;
};

export const batSanPham = SITE.tinhNang.sanPham === true;

export const sanPhamHien = (): SanPham[] => (batSanPham ? (DU_LIEU.products as SanPham[]).filter((s) => s.status !== 'draft') : []);
