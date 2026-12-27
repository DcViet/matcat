/* Nét vẽ tay cho các mô hình của Phòng thí nghiệm: nét run nhẹ, kéo quá góc, gạch bóng bút chì,
   chữ Patrick Hand và người bóng đen. Bọc quanh một context 2D, mã vẽ của mô hình giữ nguyên.
   Nét run tính theo thứ tự vẽ trong khung hình nên vẽ lại không bị rung lung tung. */
(function(g){
const P=CanvasRenderingContext2D.prototype;
const CHU='"Patrick Hand","Segoe UI",system-ui,sans-serif';
const FONT=Object.getOwnPropertyDescriptor(P,'font');
const bam=n=>{const s=Math.sin(n*12.9898+4.1414)*43758.5453;return s-Math.floor(s)};
const NGUOI=[{"d":"M-24 -470L-52 -22","w":51},{"d":"M22 -470L46 -22","w":51},{"d":"M-78 -32L-22 -32L20 -24L20 0L-78 0Z"},{"d":"M20 -32L76 -32L118 -24L118 0L20 0Z"},{"d":"M-12 -878C-48 -854 -64 -790 -64 -690C-64 -580 -54 -500 -50 -430L46 -430C66 -460 82 -530 80 -620C78 -740 62 -840 14 -878Z"},{"d":"M-44 -800L-92 -650L-98 -470","w":30},{"e":[8,-946,30,54,12]},{"d":"M0 -905L-4 -855","w":22}];

function boc(c){
 let sub=[],cur=null,dem=0,nen=null,nenRaw=null;
 const mau=v=>{const cu=c.fillStyle;c.fillStyle=v;const r=c.fillStyle;c.fillStyle=cu;return r};
 const laNen=()=>{const raw=getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
  if(raw!==nenRaw){nenRaw=raw;nen=mau(raw)}return c.fillStyle===nen};
 c.beginPath=function(){sub=[];cur=null};
 c.moveTo=function(x,y){cur={p:[[x,y]],dong:false,cong:false};sub.push(cur)};
 c.lineTo=function(x,y){if(!cur)c.moveTo(x,y);else cur.p.push([x,y])};
 c.closePath=function(){if(cur){cur.dong=true;cur=null}};
 c.arc=function(x,y,r,a0,a1,nguoc){
  let da=a1-a0;const V=Math.PI*2;
  if(!nguoc){if(da>=V)da=V;else da=((da%V)+V)%V}else{if(-da>=V)da=-V;else da=-((((-da)%V)+V)%V)}
  const n=Math.max(10,Math.ceil(Math.abs(da)*r/4));
  for(let i=0;i<=n;i++){const a=a0+da*i/n,px=x+r*Math.cos(a),py=y+r*Math.sin(a);i||cur?c.lineTo(px,py):c.moveTo(px,py)}
  cur.cong=true;cur.r=r;if(Math.abs(da)>=V-.01){cur.dong=true;cur=null}
 };
 // một đoạn hay dãy đoạn có run: s là quãng đã đi, giữ cho đường cong liền mạch
 function duong(pts,bien,pha,them){
  let s=0;
  const off=t=>bien*(Math.sin(t*.047+pha)*.65+Math.sin(t*.131+pha*2.7)*.35);
  for(let i=0;i<pts.length-1;i++){
   let [x0,y0]=pts[i],[x1,y1]=pts[i+1];const L=Math.hypot(x1-x0,y1-y0);if(!L)continue;
   const ux=(x1-x0)/L,uy=(y1-y0)/L;
   if(them){const q=them*(.4+.6*bam(dem+i*7.3)),q2=them*(.4+.6*bam(dem+i*3.1));x0-=ux*q;y0-=uy*q;x1+=ux*q2;y1+=uy*q2}
   const l=Math.hypot(x1-x0,y1-y0),k=Math.max(1,Math.ceil(l/11));
   for(let j=(i&&!them)?1:0;j<=k;j++){const t=j/k,o=off(s+l*t),px=x0+(x1-x0)*t-uy*o,py=y0+(y1-y0)*t+ux*o;
    j||(i&&!them)?P.lineTo.call(c,px,py):P.moveTo.call(c,px,py)}
   s+=l;
  }
 }
 const thang=()=>{P.beginPath.call(c);for(const q of sub){q.p.forEach((a,i)=>i?P.lineTo.call(c,a[0],a[1]):P.moveTo.call(c,a[0],a[1]));if(q.dong)P.closePath.call(c)}};
 c.stroke=function(path){
  if(path)return P.stroke.call(c,path);
  const w=c.lineWidth,al=c.globalAlpha,dut=c.getLineDash().length>0,cap=c.lineCap,noi=c.lineJoin;
  const vien=laVien(c.strokeStyle);
  dem++;c.lineCap='round';c.lineJoin='round';
  if(vien){thang();P.stroke.call(c)} // viền màu nền quanh chữ và nút: giữ nguyên
  else{
   const hai=!dut&&w>=1.3&&w<7;
   for(let lan=0;lan<(hai?2:1);lan++){
    P.beginPath.call(c);
    sub.forEach((q,n)=>{
     if(q.p.length<2)return;
     const pts=q.dong?q.p.concat([q.p[0]]):q.p;
     const goc=!q.cong&&!dut&&w>=.8&&q.p.length<=6;
     const dai=Math.hypot(pts[1][0]-pts[0][0],pts[1][1]-pts[0][1]);
     const bien=Math.min(q.cong?.45+q.r*.004:.85,.25+dai*.03)*(lan?1.6:1);
     duong(pts,q.cong&&q.r<9?.3:bien,bam(dem*3.7+n+lan*11)*6.283,goc&&dai>24&&w<7?Math.min(3.2,dai*.05):0);
    });
    if(lan){c.lineWidth=w*.5;c.globalAlpha=al*.45}
    P.stroke.call(c);
   }
  }
  c.lineWidth=w;c.globalAlpha=al;c.lineCap=cap;c.lineJoin=noi;
 };
 const laVien=s=>{const raw=getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();return s===mau(raw)};
 c.fill=function(path){
  if(path&&typeof path!=='string')return P.fill.call(c,path);
  const al=c.globalAlpha;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,S=0;
  for(const q of sub){const p=q.p;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];S+=a[0]*b[1]-b[0]*a[1];
    if(a[0]<x0)x0=a[0];if(a[0]>x1)x1=a[0];if(a[1]<y0)y0=a[1];if(a[1]>y1)y1=a[1]}}
  thang();
  // nền che khuất, hình đặc và hình nhỏ: tô phẳng
  if(al>=.9||al<.07||Math.abs(S/2)<220||laNen()){P.fill.call(c);return}
  dem++;
  c.globalAlpha=al*.5;P.fill.call(c);
  c.save();P.clip.call(c);
  const nghieng=.9,buoc=al>.3?4.6:al>.15?5.6:7;
  c.strokeStyle=c.fillStyle;c.lineWidth=al>.3?1.5:1;c.globalAlpha=Math.min(.6,al*2.1);c.setLineDash([]);c.lineCap='round';
  const h=y1-y0;P.beginPath.call(c);
  // nét gạch đặt theo lưới chung của cả khung hình nên các mảng nằm kề nhau nối liền nhau
  for(let k=Math.floor((x0+nghieng*y0)/buoc),i=0;k*buoc<x1+nghieng*y1&&i<600;k++,i++){
   const g0=k*buoc+(bam(k)-.5)*buoc*.45,j=bam(k*2.3)*1.6-.8;
   P.moveTo.call(c,g0-nghieng*y1+j,y1);P.quadraticCurveTo.call(c,g0-nghieng*(y0+y1)/2+j*1.5,(y0+y1)/2,g0-nghieng*y0-j,y0)}
  P.stroke.call(c);c.restore();c.globalAlpha=al;
 };
 c.clip=function(a){if(a&&typeof a!=='string')return P.clip.apply(c,arguments);thang();P.clip.call(c)};
 c.clearRect=function(x,y,w,h){dem=0;P.clearRect.call(c,x,y,w,h)};
 // mọi chữ đều viết tay; font này chỉ có một độ đậm và nhỏ hơn Segoe UI một chút
 Object.defineProperty(c,'font',{configurable:true,get(){return FONT.get.call(c)},set(v){
  const m=/([\d.]+)px/.exec(v);FONT.set.call(c,m?`${+(m[1]*1.17).toFixed(1)}px ${CHU}`:v)}});
 return c;
}

// người bóng đen nhìn nghiêng theo mẫu: chân tại (x,y), cao h px
function nguoi(c,x,y,h,mau,huong){
 const k=h/1000;c.save();c.translate(x,y);c.scale(k*(huong||1),k);
 c.fillStyle=mau;c.strokeStyle=mau;c.lineCap='round';c.lineJoin='round';
 for(const m of NGUOI){
  if(m.e){const [cx,cy,rx,ry,r]=m.e;P.beginPath.call(c);P.ellipse.call(c,cx,cy,rx,ry,r*Math.PI/180,0,7);P.fill.call(c)}
  else{const d=new Path2D(m.d);if(m.w){c.lineWidth=m.w;P.stroke.call(c,d)}else P.fill.call(c,d)}
 }
 c.restore();
}
// người nhìn từ trên xuống: vai và đầu
function nguoiTren(c,x,y,sc,mau){
 c.save();c.fillStyle=mau;
 P.beginPath.call(c);P.ellipse.call(c,x,y,Math.max(3,.24*sc),Math.max(1.8,.12*sc),0,0,7);P.fill.call(c);
 c.strokeStyle=getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();c.lineWidth=1;
 P.beginPath.call(c);P.arc.call(c,x,y,Math.max(2,.11*sc),0,7);P.fill.call(c);P.stroke.call(c);
 c.restore();
}
// người nhìn thẳng từ phía trước (mô hình tỉ lệ cơ thể): đúng bề rộng vai, tay chân dày đều, đầu chi cắt bằng.
// at(dx,y) đổi mét sang px; o: H chiều cao, K tỉ lệ cơ thể, voi = giơ tay với, ghe = ngồi xe lăn
function nguoiTruoc(c,at,o){
 const {H,K,sc,mau}=o,tre=H<1.35;
 const sw=K.sw*H/2;
 c.save();c.fillStyle=mau;c.strokeStyle=mau;
 const net=(pts,w,cap)=>{P.beginPath.call(c);pts.forEach((a,i)=>{const q=at(a[0],a[1]);i?P.lineTo.call(c,q[0],q[1]):P.moveTo.call(c,q[0],q[1])});
  c.lineWidth=Math.max(1.5,w*sc);c.lineCap=cap||'butt';c.lineJoin='round';P.stroke.call(c)};
 const mang=lenh=>{P.beginPath.call(c);for(const [t,...p] of lenh){const q=p.map(a=>at(a[0],a[1]).slice(0,2)).flat();
   t==='M'?P.moveTo.call(c,...q):t==='L'?P.lineTo.call(c,...q):P.bezierCurveTo.call(c,...q)}P.closePath.call(c);P.fill.call(c)};
 const bau=(cy,rx,ry)=>{const q=at(0,cy);P.beginPath.call(c);P.ellipse.call(c,q[0],q[1],Math.max(2,rx*sc),Math.max(2.5,ry*sc),0,0,7);P.fill.call(c)};
 const hip=o.ghe?.5:K.hip*H,sh=o.ghe?.5+(K.shoulder-K.hip)*H:K.shoulder*H,top=o.ghe?.5+(1-K.hip)*H:H;
 const rDau=(tre?.078:.058)*H;
 bau(top-rDau,rDau*.74,rDau);
 net([[0,top-rDau*1.8],[0,sh+.005*H]],.036*H);
 // thân: vai tròn, eo thắt nhẹ
 mang([['M',[-.022*H,sh+.022*H]],['C',[-sw*.85,sh+.02*H],[-sw,sh],[-sw,sh-.055*H]],
  ['C',[-sw*.78,sh-.12*H],[-.07*H,hip+.13*H],[-.072*H,hip+.08*H]],['C',[-.088*H,hip+.03*H],[-.092*H,hip],[-.084*H,hip-.035*H]],
  ['L',[.084*H,hip-.035*H]],['C',[.092*H,hip],[.088*H,hip+.03*H],[.072*H,hip+.08*H]],
  ['C',[.07*H,hip+.13*H],[sw*.78,sh-.12*H],[sw,sh-.055*H]],['C',[sw,sh],[sw*.85,sh+.02*H],[.022*H,sh+.022*H]]]);
 const tayXuong=d=>net([[d*(sw-.022*H),sh-.03*H],[d*(sw+.008*H),sh-(sh-hip)*.62],[d*(sw+.026*H),o.ghe?hip+.06:hip-.07*H]],.034*H);
 tayXuong(-1);
 if(o.voi&&!o.ghe)net([[sw-.022*H,sh-.025*H],[sw+.045*H,sh+K.arm*H*.45],[sw+.05*H,sh+K.arm*H]],.034*H);else tayXuong(1);
 if(!o.ghe){
  for(const d of [-1,1]){
   net([[d*.046*H,hip-.01*H],[d*.054*H,.025*H]],.056*H);
   mang([['M',[d*.028*H,.032*H]],['L',[d*.082*H,.032*H]],['L',[d*.108*H,0]],['L',[d*.028*H,0]]]);
  }
 }else{
  const w=o.rongGhe/2;
  for(const d of [-1,1]){ // bánh xe nhìn từ trước, cẳng chân và bàn đạp
   net([[d*w,0],[d*w,.62]],.055,'round');
   net([[d*.085,hip-.02],[d*.1,.14]],.062*H);
   mang([['M',[d*.05,.15]],['L',[d*.15,.15]],['L',[d*.17,.1]],['L',[d*.05,.1]]]);
   net([[d*w,.34],[d*.2,.45],[d*.2,.1]],.02);
  }
  net([[-.25,.47],[.25,.47]],.04);
 }
 c.restore();
}
g.NetTay={boc,nguoi,nguoiTren,nguoiTruoc,CHU};
if(document.fonts&&document.fonts.load)document.fonts.load('16px "Patrick Hand"','Ấẽđ').then(()=>g.dispatchEvent(new Event('nettay-font')),()=>{});
})(window);
