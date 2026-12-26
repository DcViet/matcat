// Dòng ghi công dưới ảnh bìa: ảnh phạm vi công cộng và CC0 không cần ghi tình trạng bản quyền,
// nên chỉ giữ tên tác giả, tác phẩm, nơi lưu giữ. Ảnh CC BY và CC BY-SA bắt buộc ghi công, giữ nguyên.
// Trong tệp bài vẫn ghi đủ giấy phép (công cụ kiểm trước khi đăng cần đến).
const CC_BY = /CC[ -]?BY/i;
const PD = String.raw`(?:public domain|phạm vi công cộng|thuộc phạm vi công cộng|sở hữu công cộng|CC0(?: 1\.0)?|Public Domain Mark(?: 1\.0)?)`;

export function gonGhiCong(dong: string): string {
  const s = dong.replace(/\s*\((?:tệp|file)\s[^()]*(?:\([^()]*\))?[^()]*\)/g, '');
  if (CC_BY.test(s) || !new RegExp(PD, 'i').test(s)) return s;
  return s
    .replace(new RegExp(String.raw`\s*\(\s*${PD}\s*\)`, 'gi'), '')
    .replace(new RegExp(String.raw`[,;]?\s*(?:ảnh\s+)?(?:phát hành theo |released (?:under|into the) |đã vào |đều thuộc |đều ở |both |all |đều )?${PD}(?=$|\s*\(|[,;.]|\s+(?:qua|via)\s)`, 'gi'), '')
    .replace(/\s+(?:và|and) Wikimedia Commons\b/g, '')
    .replace(/[,;]?\s*(?<![\p{L}\p{N}])(?:qua|via) (?:Wikimedia Commons|Flickr|Openverse)\b/gu, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/^[\s,;]+|[\s,;]+$/g, '');
}
