/* Bộ khung 3D dùng chung cho các sơ đồ tương tác của Mặt Cắt. Không phụ thuộc thư viện ngoài.
   Quy ước: đơn vị mét; trục y hướng lên; yaw=0 nhìn từ phía z dương vào; x sang phải. */
(function(g){
const qs=new URLSearchParams(location.search);
const lang=qs.get('lang')==='en'?'en':'vi';
document.documentElement.lang=lang;
try{const t=parent.document.documentElement.dataset.theme;if(t)document.documentElement.dataset.theme=t;}catch(e){}
const css=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const $=id=>document.getElementById(id);
const fmt=n=>lang==='vi'?String(n).replace('.',','):String(n);
const colors=()=>({ink:css('--ink'),mut:css('--muted'),lin:css('--line'),acc:css('--accent'),bg:css('--bg')});

function View(cv,o){
 this.cv=cv;this.ctx=cv.getContext('2d');
 this.yaw=o.yaw==null?-0.6:o.yaw;this.pitch=o.pitch==null?0.45:o.pitch;
 this.center=o.center||[0,0,0];this.span=o.span||[20,14];
 this.home={yaw:this.yaw,pitch:this.pitch};this.q=[];this.W=0;this.H=0;this.dpr=1;this.sc=1;
 this.minPitch=o.minPitch==null?0:o.minPitch;
 this.onsize=()=>{};
 new ResizeObserver(()=>this.size()).observe(cv);
}
View.prototype.size=function(){
 const cv=this.cv;this.dpr=Math.min(2,window.devicePixelRatio||1);
 this.W=cv.clientWidth;this.H=cv.clientHeight;cv.width=this.W*this.dpr;cv.height=this.H*this.dpr;
 this.sc=Math.min(this.W/this.span[0],this.H/this.span[1]);this.onsize();
};
View.prototype.P=function(x,y,z){
 const c=this.center,cy=Math.cos(this.yaw),sy=Math.sin(this.yaw);
 x-=c[0];y-=c[1];z-=c[2];
 const X=x*cy+z*sy,Z=-x*sy+z*cy,cp=Math.cos(this.pitch),sp=Math.sin(this.pitch);
 return[this.W/2+X*this.sc,this.H/2-(y*cp-Z*sp)*this.sc,y*sp+Z*cp];
};
View.prototype.viewer=function(){const cp=Math.cos(this.pitch),sp=Math.sin(this.pitch);return[-cp*Math.sin(this.yaw),sp,cp*Math.cos(this.yaw)]};
View.prototype.begin=function(){
 const c=this.ctx;c.setTransform(this.dpr,0,0,this.dpr,0,0);c.clearRect(0,0,this.W,this.H);this.q=[];this.C=colors();
};
View.prototype.line=function(pts,col,w,dash,alpha){
 const c=this.ctx;c.beginPath();
 pts.forEach((p,i)=>{const q=this.P(p[0],p[1],p[2]);i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1])});
 c.strokeStyle=col;c.lineWidth=w||1;c.globalAlpha=alpha==null?1:alpha;c.setLineDash(dash||[]);c.stroke();c.setLineDash([]);c.globalAlpha=1;
};
View.prototype.poly=function(pts,fill,alpha,stroke,sw){
 const c=this.ctx;c.beginPath();
 pts.forEach((p,i)=>{const q=this.P(p[0],p[1],p[2]);i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1])});c.closePath();
 if(fill){c.globalAlpha=alpha==null?1:alpha;c.fillStyle=fill;c.fill();c.globalAlpha=1}
 if(stroke){c.strokeStyle=stroke;c.lineWidth=sw||1;c.stroke()}
};
View.prototype.text=function(s,x,y,col,align,size,weight){
 const c=this.ctx;c.font=`${weight||400} ${size||12}px "Segoe UI",system-ui,sans-serif`;c.fillStyle=col;c.textAlign=align||'left';
 if(this.C){c.lineJoin='round';c.lineWidth=3;c.strokeStyle=this.C.bg;c.strokeText(s,x,y)}
 c.fillText(s,x,y);
};
View.prototype.label3=function(s,x,y,z,col,align,size,weight){const q=this.P(x,y,z);this.text(s,q[0],q[1],col||this.C.ink,align||'center',size,weight)};
/* hộp đặc; o: fill (màu nền mặt), cutTop, cutFront (mặt bị cắt tô nhấn), alpha (độ đậm bóng) */
View.prototype.box=function(x0,y0,z0,x1,y1,z1,o){
 o=o||{};
 const c=[(x0+x1)/2,(y0+y1)/2,(z0+z1)/2],d=this.P(c[0],c[1],c[2])[2]+(o.bias||0);
 this.q.push({d,f:()=>this._box(x0,y0,z0,x1,y1,z1,o)});
};
View.prototype._box=function(x0,y0,z0,x1,y1,z1,o){
 const V=this.viewer(),C=this.C,ctx=this.ctx;
 const faces=[
  {n:[0,1,0],p:[[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]],s:.04,cut:o.cutTop},
  {n:[0,-1,0],p:[[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]],s:.2},
  {n:[0,0,1],p:[[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],s:.12,cut:o.cutFront},
  {n:[0,0,-1],p:[[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0]],s:.2},
  {n:[1,0,0],p:[[x1,y0,z0],[x1,y0,z1],[x1,y1,z1],[x1,y1,z0]],s:.16,cut:o.cutRight},
  {n:[-1,0,0],p:[[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]],s:.16}];
 for(const f of faces){
  if(f.n[0]*V[0]+f.n[1]*V[1]+f.n[2]*V[2]<=1e-6)continue;
  const pts=f.p.map(p=>this.P(p[0],p[1],p[2]));
  ctx.beginPath();pts.forEach((q,i)=>i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]));ctx.closePath();
  ctx.globalAlpha=1;ctx.fillStyle=C.bg;ctx.fill();
  if(f.cut){ctx.globalAlpha=.45;ctx.fillStyle=C.acc;ctx.fill()}
  else{ctx.globalAlpha=(o.alpha==null?1:o.alpha)*f.s;ctx.fillStyle=o.fill||C.ink;ctx.fill()}
  ctx.globalAlpha=f.cut?1:.75;ctx.strokeStyle=f.cut?C.acc:C.ink;ctx.lineWidth=f.cut?1.4:.9;ctx.stroke();ctx.globalAlpha=1;
 }
};
View.prototype.flush=function(){this.q.sort((a,b)=>a.d-b.d);this.q.forEach(i=>i.f());this.q=[]};
View.prototype.person=function(x,z,h,label){
 const C=this.C,ctx=this.ctx,b=this.P(x,0,z),t=this.P(x,h,z),n=this.P(x,h*.88,z),hr=Math.max(2.5,.1*this.sc);
 ctx.strokeStyle=C.ink;ctx.lineWidth=Math.max(2,.12*this.sc);ctx.lineCap='round';
 ctx.beginPath();ctx.moveTo(b[0],b[1]);ctx.lineTo(n[0],n[1]);ctx.stroke();ctx.lineCap='butt';
 ctx.beginPath();ctx.arc(t[0],t[1]-hr*.4,hr,0,7);ctx.fillStyle=C.ink;ctx.fill();
 if(label)this.text(label,b[0]+8,b[1]-2,C.ink,'left',12,600);
};
View.prototype.scalebar=function(x,z,len,label){
 const C=this.C,a=this.P(x,0,z),b=this.P(x+len,0,z),c=this.ctx;
 /* màn hình thấp: đẩy cả thước vào trong khung để chữ số đo không bị cắt */
 /* bên phải còn có dòng hướng dẫn ở đáy nên phải chừa cao hơn */
 c.save();c.translate(Math.max(0,8-Math.min(a[0],b[0])),Math.min(0,this.H-(Math.max(a[0],b[0])>this.W-195?24:7)-((a[1]+b[1])/2+16)));
 this.line([[x,0,z],[x+len,0,z]],C.ink,2.4);
 this.line([[x,0,z-.25],[x,0,z+.25]],C.ink,2);this.line([[x+len,0,z-.25],[x+len,0,z+.25]],C.ink,2);
 this.text(label,(a[0]+b[0])/2,(a[1]+b[1])/2+16,C.ink,'center',12,600);
 c.restore();
};
View.prototype.arrow=function(p0,p1,col,w){
 this.line([p0,p1],col,w||2);
 const a=this.P(...p0),e=this.P(...p1),ang=Math.atan2(e[1]-a[1],e[0]-a[0]),ctx=this.ctx;
 ctx.beginPath();ctx.moveTo(e[0],e[1]);ctx.lineTo(e[0]-9*Math.cos(ang-.45),e[1]-9*Math.sin(ang-.45));ctx.lineTo(e[0]-9*Math.cos(ang+.45),e[1]-9*Math.sin(ang+.45));ctx.closePath();ctx.fillStyle=col;ctx.fill();
};
View.prototype.bindDrag=function(redraw){
 const cv=this.cv,v=this;let drag=null;
 const clamp=()=>{v.pitch=Math.max(v.minPitch,Math.min(Math.PI/2,v.pitch))};
 cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY};cv.setPointerCapture(e.pointerId)});
 cv.addEventListener('pointermove',e=>{if(!drag)return;v.yaw+=(e.clientX-drag.x)*.008;v.pitch+=(e.clientY-drag.y)*.008;clamp();drag={x:e.clientX,y:e.clientY};redraw()});
 const up=()=>{drag=null};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
 cv.addEventListener('dblclick',()=>{v.yaw=v.home.yaw;v.pitch=v.home.pitch;redraw()});
 cv.addEventListener('keydown',e=>{const k={ArrowLeft:[-.1,0],ArrowRight:[.1,0],ArrowUp:[0,-.1],ArrowDown:[0,.1]}[e.key];if(!k)return;e.preventDefault();v.yaw+=k[0];v.pitch+=k[1];clamp();redraw()});
};
function btn(parent,label,on,pressed){
 const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=on;b._p=pressed;parent.appendChild(b);return b;
}
function slider(parent,label,min,max,val,step,oninput,unit,fmtv){
 const l=document.createElement('label'),s=document.createElement('span');s.textContent=label;
 const i=document.createElement('input');i.type='range';i.min=min;i.max=max;i.step=step||1;i.value=val;
 const o=document.createElement('output');
 const show=()=>{o.textContent=(fmtv?fmtv(+i.value):fmt(i.value))+(unit||'')};
 i.oninput=()=>{show();oninput(+i.value)};show();
 l.append(s,i,o);parent.appendChild(l);
 return {el:i,set(v){i.value=v;show()}};
}
function pressed(btns){btns.forEach(b=>{if(b._p)b.setAttribute('aria-pressed',b._p()?'true':'false')})}
g.MC={lang,css,$,fmt,colors,View,btn,slider,pressed};
})(window);
