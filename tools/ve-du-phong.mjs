// Vẽ bộ hình dự phòng đồng nhất vào public/du-phong/. Chạy: node tools/ve-du-phong.mjs
// Nét mực đen, nét đỏ đất, nền giấy ngà. Hình minh họa ý chung, không phải bản vẽ của công trình có thật.
import { mkdirSync, writeFileSync } from 'node:fs';

const M = '#1c1b19', D = '#b4472e', N = '#a8a498', G = '#f7f4ee';
const dat = (y = 232) => `<path d="M24 ${y}H376" stroke="${M}" stroke-width="3"/>` +
  Array.from({ length: 22 }, (_, i) => `<path d="M${36 + i * 16} ${y + 3}l-10 12" stroke="${N}" stroke-width="1"/>`).join('');
const nguoi = (x, y, c = M) => `<g fill="none" stroke="${c}" stroke-width="1.4"><circle cx="${x}" cy="${y - 50}" r="5"/><path d="M${x} ${y - 45}V${y - 22}L${x - 8} ${y}M${x} ${y - 22}L${x + 8} ${y}M${x - 10} ${y - 30}L${x} ${y - 40}L${x + 10} ${y - 32}"/></g>`;
const cay = (x, y) => `<g fill="none" stroke="${M}" stroke-width="1.2"><path d="M${x} ${y}V${y - 44}"/><circle cx="${x}" cy="${y - 62}" r="22"/><circle cx="${x - 12}" cy="${y - 50}" r="13"/><circle cx="${x + 13}" cy="${y - 52}" r="12"/></g>`;
const cat = (d) => `<path d="${d}" fill="${M}"/>`;
const net = (d, c = M, w = 1.4, dash = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
const tia = (d) => net(d, D, 1.4, '6 5');

const HINH = {
  'mat-cat-nha': dat() + cat('M92 232V128h8v104zM268 232V128h8v104zM92 128L184 68l92 60h-12l-80-52-80 52zM100 176h116v7H100z') + net('M216 232V190h28v42M112 128h44v28h-44z') + tia('M330 60L246 148L196 232') + nguoi(150, 232) + cay(336, 232),
  'mat-cat-bao-tang': dat() + cat('M62 232V132h9v100zM329 232V132h9v100zM200 232V132h7v100z') + net('M66 132C70 74 130 62 133 62M137 62c3 0 63 12 67 70M204 132c4-58 64-70 67-70M275 62c3 0 58 12 59 70', M, 6) + tia('M135 40V62L104 112L92 200M273 40V62L304 112L316 200') + nguoi(120, 232) + net('M76 160h6v34h-6z', D, 3),
  'dat-doc': net('M24 240L130 226L376 96', M, 3) + cat('M132 224V150h8v70zM214 180V104h8v72zM132 150h90v7h-90zM122 150l52-34 58-14v8l-54 14-46 30z') + net('M150 219v-30M186 201v-26M258 156v-46h62v13') + nguoi(182, 150) + cay(76, 232) + tia('M338 46L232 136'),
  'cua-so': cat('M168 36h18v78h-18zM168 196h18v36h-18z') + net('M177 114v82', M, 2) + dat() + nguoi(92, 232) + cay(312, 232) + tia('M98 184L177 114L350 54M98 184L177 196L250 207'),
  'cau-thang': dat() + cat('M70 232v-9h24v-18h24v-18h24v-18h24v-18h24v-18h24v-18h24v-18h64v10h-60v18h-24v18h-24v18h-24v18h-24v18h-24v18h-24v18z') + net('M82 188L254 58h44', D, 2) + nguoi(276, 97) + net('M314 232V97'),
  'gieng-troi': dat() + cat('M70 232V60h8v172zM322 232V60h8v172zM78 112h82v7H78zM240 112h82v7h-82zM78 172h82v7H78zM240 172h82v7h-82zM78 60h90v7H78zM232 60h90v7h-90z') + tia('M190 30L172 232M214 30L232 232M202 30V232') + nguoi(112, 232) + nguoi(280, 112) + cay(202, 232),
  'mai-nha': dat() + cat('M44 128L200 56l156 72h-22L200 66 66 128zM108 232V126h8v106zM284 232V126h8v106z') + net('M132 232v-60h40v60M228 172h40v32h-40z') + tia('M352 44L292 130') + net('M150 108c14-12 30-12 44 0s30 12 44 0', D, 1.4) + nguoi(204, 232),
  'san-trong': dat() + cat('M52 232V120h8v112zM142 232V120h8v112zM250 232V120h8v112zM340 232V120h8v112zM44 122l56-34 56 34h-12l-44-26-44 26zM244 122l56-34 56 34h-12l-44-26-44 26z') + cay(200, 232) + nguoi(100, 232) + tia('M232 36L176 120') + net('M150 226h100', D, 2),
  'noi-that': net('M60 232L120 180V60L60 36M340 232L280 180V60L340 36M120 180H280M120 60H280') + dat() + net('M150 232v-34h100v34M150 198v-18h100v18M158 232v8M242 232v8', M, 1.6) + net('M200 40v44', M, 1) + net('M182 96a18 18 0 0 1 36 0z', D, 2) + net('M140 92h34v42h-34zM296 100v92l26 14V88z', M, 1.2),
  'bo-cuc': net('M76 44h248v182H76z', M, 2.5) + net('M159 44v182M241 44v182M76 105h248M76 165h248', N, 1) + net('M76 190c46-10 70-44 108-40s58 34 140 6', M, 1.8) + `<circle cx="241" cy="105" r="22" fill="none" stroke="${D}" stroke-width="2.4"/>` + net('M118 165l24-52 28 52', M, 1.6) + net('M200 232v18M186 250h28', M, 1.6),
  'phac-thao': net('M70 70l130 14 130-14v150l-130 14-130-14zM200 84v150', M, 2) + net('M96 116h70M96 134h82M96 152h58', N, 1.2) + net('M222 190v-40l34-28 34 28v40M240 190v-24h18v24', M, 1.5) + net('M286 60l44-30 10 14-44 30-16 4z', D, 2),
};

mkdirSync('public/du-phong', { recursive: true });
for (const [ten, than] of Object.entries(HINH)) {
  writeFileSync(`public/du-phong/${ten}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="400" height="300"><rect width="400" height="300" fill="${G}"/>${than}</svg>\n`);
}
console.log(Object.keys(HINH).length, 'hình');
