'use strict';
/* ===================================================================== rasteriser (pixel matter)  */
class Raster{constructor(ctx){this.ctx=ctx;this.resize()}
 resize(){const c=this.ctx.canvas;this.w=c.width;this.h=c.height;this.img=this.ctx.createImageData(this.w,this.h);this.d=this.img.data;this.u32=new Uint32Array(this.d.buffer);this.clip=[0,0,this.w,this.h]}
 clear(c){this.u32.fill((255<<24)|(c[2]<<16)|(c[1]<<8)|c[0])}
 rect(x0,y0,w,h,r,g,b,a){let x1=x0+w,y1=y0+h;const C=this.clip;if(x0<C[0])x0=C[0];if(y0<C[1])y0=C[1];if(x1>C[2])x1=C[2];if(y1>C[3])y1=C[3];if(x1<=x0||y1<=y0)return;const d=this.d,W=this.w;
  for(let y=y0;y<y1;y++){let i=(y*W+x0)*4;for(let x=x0;x<x1;x++,i+=4){d[i]+=(r-d[i])*a;d[i+1]+=(g-d[i+1])*a;d[i+2]+=(b-d[i+2])*a}}}
 sq(x,y,s,r,g,b,a){if(s<1){a*=Math.max(.25,s);s=1}const si=Math.round(s);this.rect(Math.round(x-si/2),Math.round(y-si/2),si,si,r,g,b,a)}
 hollow(x,y,s,r,g,b,a){if(s<3.2){this.sq(x,y,Math.max(1,s*.7),r,g,b,a*.55);return}const si=Math.round(s),x0=Math.round(x-si/2),y0=Math.round(y-si/2),lw=s>14?2:1;
  this.rect(x0,y0,si,lw,r,g,b,a);this.rect(x0,y0+si-lw,si,lw,r,g,b,a);this.rect(x0,y0+lw,lw,si-2*lw,r,g,b,a);this.rect(x0+si-lw,y0+lw,lw,si-2*lw,r,g,b,a)}
 gridBegin(cs){this.cs=Math.max(2,Math.round(cs));this.gw=Math.ceil(this.w/this.cs);this.gh=Math.ceil(this.h/this.cs);const n=this.gw*this.gh;if(!this.ga||this.ga.length<n*5)this.ga=new Float32Array(n*5);else this.ga.fill(0,0,n*5)}
 gridAdd(x,y,r,g,b,a,tr){const gx=Math.floor(x/this.cs),gy=Math.floor(y/this.cs);if(gx<0||gy<0||gx>=this.gw||gy>=this.gh)return;const i=(gy*this.gw+gx)*5,A=this.ga;A[i]+=r*a;A[i+1]+=g*a;A[i+2]+=b*a;A[i+3]+=a;if(tr)A[i+4]+=a}
 gridFlush(){const A=this.ga,cs=this.cs,gap=cs>=5?1:0;for(let gy=0;gy<this.gh;gy++)for(let gx=0;gx<this.gw;gx++){const i=(gy*this.gw+gx)*5,a=A[i+3];if(a<=0)continue;const r=A[i]/a,g=A[i+1]/a,b=A[i+2]/a,al=Math.min(1,a*.55);
  if(A[i+4]/a>.5&&cs>=4)this.hollow(gx*cs+cs/2,gy*cs+cs/2,cs-gap,r,g,b,al);else this.rect(gx*cs,gy*cs,cs-gap,cs-gap,r,g,b,al)}}
 /* v5 fine point: one anti-aliased sub-pixel point, splatted bilinearly over 4 pixels */
 dot(x,y,r,g,b,a){x-=.5;y-=.5;const x0=Math.floor(x),y0=Math.floor(y),C=this.clip;if(x0<C[0]||y0<C[1]||x0+1>=C[2]||y0+1>=C[3])return;const fx=x-x0,fy=y-y0,d=this.d,W=this.w;
  let i=(y0*W+x0)*4,w=a*(1-fx)*(1-fy);d[i]+=(r-d[i])*w;d[i+1]+=(g-d[i+1])*w;d[i+2]+=(b-d[i+2])*w;i+=4;w=a*fx*(1-fy);d[i]+=(r-d[i])*w;d[i+1]+=(g-d[i+1])*w;d[i+2]+=(b-d[i+2])*w;
  i+=W*4;w=a*fx*fy;d[i]+=(r-d[i])*w;d[i+1]+=(g-d[i+1])*w;d[i+2]+=(b-d[i+2])*w;i-=4;w=a*(1-fx)*fy;d[i]+=(r-d[i])*w;d[i+1]+=(g-d[i+1])*w;d[i+2]+=(b-d[i+2])*w}
 // round 6: one round point with a soft edge (radius in pixels; below 0.8 px it is a single anti-aliased splat)
 disc(x,y,rad,r,g,b,a){if(rad<.8){this.dot(x,y,r,g,b,a*Math.max(.35,rad/.8));return}const C=this.clip,d=this.d,W=this.w,R2=rad+.5;
  const x0=Math.max(C[0],Math.floor(x-R2)),x1=Math.min(C[2]-1,Math.ceil(x+R2)),y0=Math.max(C[1],Math.floor(y-R2)),y1=Math.min(C[3]-1,Math.ceil(y+R2));
  /* 2026-12-27 (field lag): same result as before (coverage = rad+.5-distance, clamped to 0..1), but the inner pixels skip the
     square root and each row only visits the columns its circle reaches; this was over half of every field frame. */
  const Ro=R2*R2,Ri=rad>.5?(rad-.5)*(rad-.5):-1,cx=x-.5;
  for(let yy=y0;yy<=y1;yy++){const dy=yy+.5-y,dy2=dy*dy;if(dy2>=Ro)continue;const hw=Math.sqrt(Ro-dy2),xa=Math.max(x0,Math.floor(cx-hw)),xb=Math.min(x1,Math.ceil(cx+hw));let i=(yy*W+xa)*4;
   for(let xx=xa;xx<=xb;xx++,i+=4){const dx=xx-cx,q=dx*dx+dy2;if(q>=Ro)continue;const w=q<=Ri?a:a*Math.min(1,R2-Math.sqrt(q));d[i]+=(r-d[i])*w;d[i+1]+=(g-d[i+1])*w;d[i+2]+=(b-d[i+2])*w}}}
 put(){this.ctx.putImageData(this.img,0,0)}}

/* ===================================================================== renderer
   One function draws any plant in any of the material directions. */
function attach(pf,at){const n=pf.n,fi=clamp(at)*(n-1),i0=Math.min(n-2,Math.floor(fi)),q=fi-i0,a=pf.pts;
 const p=[lerp(a[i0*3],a[i0*3+3],q),lerp(a[i0*3+1],a[i0*3+4],q),lerp(a[i0*3+2],a[i0*3+5],q)];const t=norm([a[i0*3+3]-a[i0*3],a[i0*3+4]-a[i0*3+1],a[i0*3+5]-a[i0*3+2]]);
 const b1=norm(add(pf.side,mul(t,-dot(pf.side,t)))),b2=cross(t,b1);return[p,t,b1,b2]}
function makeCam(rect,P,view){const top=P.height*1.2+P.G.flowerSize*.6,bot=-P.rootDepth;const H=top-bot;const scale=Math.min(rect.h*.88/H,rect.w*.9/(P.height*.9+60))*view.zoom;
 return{ox:rect.x+rect.w/2+view.panx,oy:rect.y+rect.h/2+view.pany,scale,cx:0,cy:(top+bot)/2,cz:0,cyw:Math.cos(view.yaw),syw:Math.sin(view.yaw),cp:Math.cos(view.pitch),sp:Math.sin(view.pitch),foc:900}}
const FINE={k:.55,a:.9};const SINGLE={k:.32,min:.7,max:1.9,a:.92,dens:2.5};const GLY='0123456789+·:×'.split('');
function drawPlant(P,S,cam,rs,opt){
 const O=P.organs,F=new Array(O.length),G=P.G,mode=opt.mode,tau=opt.tau||0,us=opt.us,dens=opt.dens,A0=opt.alpha??1,glyphs=opt.glyphs;let count=0, focusOpacity=1;
 /* R6 coherence guard (R6-11): fragmentation is meant to be local. When more than a quarter of the plant's organs are
    fragmenting at once, the scatter is scaled down so the plant keeps its anatomy instead of dissolving into dust. */
 let fragN=0,allN=0;for(const s of S){if(!s)continue;allN++;if(s.frag>.05)fragN++}const fragK=fragN/Math.max(1,allN)>.25?.25/(fragN/allN):1;
 let fineGrow=1,fineDrop=0,cA,cB,cC,oA,offx,offy,offz,fragA,fragS,traceA,reread,aMul,szBase;const SH3=opt.shade3d||0,SHR=Math.max(20,P.height*.32),SHH=Math.max(20,P.height),SHC=(()=>{if(!SH3)return null;const x=(opt.world||[0,0,0])[0]-cam.cx,y=(opt.world||[0,0,0])[1]+P.height*.5-cam.cy,z=(opt.world||[0,0,0])[2]-cam.cz,x1=x*cam.cyw-z*cam.syw,z1=x*cam.syw+z*cam.cyw;return[x1,y*cam.sp+z1*cam.cp]})(),/* lecturer brief §10: a soft key light from the upper left and front, so each field flower reads as a body in space, not a flat print */SAT=opt.sat||1,AO=opt.ao||0,WO=opt.world||[0,0,0],oyC=Math.cos(opt.objYaw||0),oyS=Math.sin(opt.objYaw||0),LT=opt.light,noRoots=opt.noRoots,rootA=opt.rootAlpha??1;
 const emit=(x,y,z,f,k,r,t,szm,layer)=>{
  if(!focusOpacity)return;
  if(fragA>.01&&f<fragA*1.15){const a=fragA*(1-f)*fragS,an=k*TAU*7.3;x+=Math.cos(an)*a;y+=(r-.5)*2.2*a;z+=Math.sin(an)*a;szm*=1-.45*fragA}
  const yLoc=y+offy;/* R12b: height above the ground, for the grass shade */
  x+=offx;z+=offz;if(oyS){const xr=x*oyC-z*oyS;z=x*oyS+z*oyC;x=xr}x+=WO[0]-cam.cx;y+=offy-cam.cy+WO[1];z+=WO[2]-cam.cz;
  const x1=x*cam.cyw-z*cam.syw,z1=x*cam.syw+z*cam.cyw,y2=y*cam.cp-z1*cam.sp,z2=y*cam.sp+z1*cam.cp;if(z2<-cam.foc*.9)return;
  const ps=cam.foc/(cam.foc+z2),sx=cam.ox+x1*cam.scale*ps,sy=cam.oy-y2*cam.scale*ps,sz=szBase*ps*szm;
  const C=rs.clip;if(sx<C[0]-sz||sy<C[1]-sz||sx>C[2]+sz||sy>C[3]+sz)return;
  const j=.84+.32*k;let cr=lerp(cA[0],cB[0],t)*j,cg=lerp(cA[1],cB[1],t)*j,cb=lerp(cA[2],cB[2],t)*j;if(LT){cr*=LT[0];cg*=LT[1];cb*=LT[2]}if(SHC){const m=clamp(1+SH3*(-.42*(x1-SHC[0])/SHR-.55*(z2-SHC[1])/SHR+.22*(yLoc/SHH-.5)),.62,1.3);cr*=m;cg*=m;cb*=m}if(AO&&yLoc<AO){const m=.38+.62*Math.pow(Math.max(0,yLoc)/AO,.7);cr*=m;cg*=m;cb*=m}if(SAT!==1){const l=.3*cr+.59*cg+.11*cb;cr=Math.max(0,l+(cr-l)*SAT);cg=Math.max(0,l+(cg-l)*SAT);cb=Math.max(0,l+(cb-l)*SAT)}let a=aMul*focusOpacity*(layer?.5:.9);count++;
  const traced=f<traceA;
  if(traced){if(reread<.5){cr=lerp(cr,TRACE[0],.6);cg=lerp(cg,TRACE[1],.6);cb=lerp(cb,TRACE[2],.6)}else{cr=lerp(cr,cC[0],.5);cg=lerp(cg,cC[1],.5);cb=lerp(cb,cC[2],.5)}}
  if(mode==='grid'){rs.gridAdd(sx,sy,cr,cg,cb,a,traced&&reread<.5);return}
  if(mode==='fine'){/* v5 D3 fine points: each unit is built from several sub-pixel points whose size stays fixed on screen,
    so the silhouette holds at a distance and the construction appears as you zoom in. Growth and deterioration act on the points:
    a growing organ fills in, a drying one opens gaps and loses points, a fragmenting one scatters them. */
   const hollowU=traced&&reread<.5;let n=Math.min(28,Math.max(1,Math.round(sz*sz*FINE.k)))*fineGrow*(1-fineDrop);const nn=Math.floor(n)+((k*7.31%1)<n%1?1:0);if(nn<=0)return;
   const sp=sz*(.5+.35*fragA),aa=a*FINE.a*(hollowU?.7:1),base=k*TAU;
   for(let i=0;i<nn;i++){const q=hollowU?.92:Math.sqrt((i+.5)/nn),an=base+i*2.39996,jit=((k*131+i*.618)%1),rr=q*sp*(1+.25*(jit-.5));const px=sx+Math.cos(an)*rr,py=sy+Math.sin(an)*rr*.92;
    const j2=.86+.28*jit;rs.dot(px,py,cr*j2,cg*j2,cb*j2,aa)}
   return}
  if(mode==='single'){/* round 6 (Hadar 2026-12-20): the flower is built from single points. One unit = one round point, never a
    cluster of smaller points; its size follows depth only a little so the construction stays legible near and far, and the
    organ's surface is carried by the number of points (genUnits density), not by their size. */
   const hollowU=traced&&reread<.5,rad=clamp(sz*SINGLE.k,SINGLE.min,SINGLE.max)*(1-.3*fragA);if(fineDrop>0&&(k*7.31%1)<fineDrop)return;
   rs.disc(sx,sy,rad,cr,cg,cb,a*SINGLE.a*(hollowU?.6:1)*fineGrow);return}
  if(mode==='glyph'&&sz>=5){if(r<.55&&glyphs.length<7000)glyphs.push(sx,sy,sz,cr,cg,cb,a,Math.floor(k*GLY.length),traced&&reread<.5?1:0);else if(r>=.55)return;else rs.sq(sx,sy,sz*.6,cr,cg,cb,a);return}
  if(traced&&reread<.5)rs.hollow(sx,sy,Math.max(sz,1.2)*1.15,cr,cg,cb,a);else rs.sq(sx,sy,sz,cr,cg,cb,a)};
 const FACE=opt.face&&!(P.form&&P.form.plan==='weeping')?(()=>{if(!P._headAx){P._headAx=new Set();for(const q of O)if(q.parent>=0&&q.at>=.99&&(q.role==='petal'||q.role==='ray'||q.role==='center')&&O[q.parent]&&O[q.parent].kind==='axis')P._headAx.add(q.parent)}
  return{H:P._headAx,k:opt.face,d:norm([-cam.syw*cam.cp,-cam.sp+.5,-cam.cyw*cam.cp])}})():null;
 for(let id=0;id<O.length;id++){const o=O[id],s=S[id];focusOpacity=opt.onlyId!=null&&opt.onlyId!==id?0:opt.focusId==null||opt.focusId===id?1:.22;if(s.g<=.002)continue;if(noRoots&&o.kind==='root')continue;if(opt.onlyRoots&&o.kind!=='root')continue;
  let p,t,b1,b2,off=[0,0,0],alpha=A0;
  if(o.parent>=0){const pf=F[o.parent];if(!pf)continue;[p,t,b1,b2]=attach(pf,o.at);off=pf.off;alpha=pf.alpha;
   if(FACE&&o.at>=.99&&FACE.H.has(o.parent)){/* R16s (Hadar 2026-12-29): for a print, each flower head turns toward the viewer, a little from above, so its petals read instead of an edge-on line */t=norm(add(mul(t,1-FACE.k),mul(FACE.d,FACE.k)));b1=norm(add(pf.side,mul(t,-dot(pf.side,t))));if(!(b1[0]||b1[1]||b1[2])||isNaN(b1[0]))b1=perp(t);b2=cross(t,b1)}}
  const role=o.role;let colA,colB;
  if(role==='petal'||role==='ray'){colA=mix3(G.rgb.petal,G.rgb.center,.28);colB=G.rgb.tip}
  else if(role==='leaf'||role==='sepal'){colA=mix3(G.rgb.leaf,[20,24,18],.25);colB=mix3(G.rgb.leaf,G.rgb.tip,role==='sepal'?.25:.08)}
  else if(role==='stamen'){colA=mix3(G.rgb.center,TRACE,.35);colB=G.rgb.center}
  else if(role==='center'){colA=G.rgb.center;colB=mix3(G.rgb.center,G.rgb.petal,.5)}
  else if(role==='root'){colA=G.rgb.root;colB=mix3(G.rgb.root,[120,110,95],.35)}
  else{colA=G.rgb.stem;colB=mix3(G.rgb.stem,G.rgb.leaf,.4)}
  if(o.rgbA){/* R15t: an organ may carry its own colour (body plans with a colour gradient along the plant) */colA=o.rgbA;colB=o.rgbB||o.rgbA}
  const dr=s.dry*.85,dm=lerp(1,.55,s.dorm);cA=mix3(colA,PAPER,dr).map(v=>v*dm);cB=mix3(colB,PAPER,dr).map(v=>v*dm);
  if(s.vivid||s.mute){/* 2026-12-28 whole-flower expression: vivid (good moments) saturates and lifts the colour, mute (hard) greys and darkens it */const mu=Math.min(1,s.mute||0),vv=(s.vivid||0)*(P.form?.4:1)/* R16: new forms already carry a chosen palette; a good moment lifts it, never to neon */,sat=1+1.5*vv-.85*mu,br=1+.3*vv-.42*mu,f=c=>{const L=.3*c[0]+.59*c[1]+.11*c[2];const d=c.map(x=>Math.max(0,Math.min(255,(L+(x-L)*sat)*br)));return mu?mix3(d,[118,96,74].map(x=>x*Math.max(.5,L/150)),.45*mu):d};cA=f(cA);cB=f(cB)}
  if(opt.glow&&opt.glow.v>.01&&(role==='leaf'||role==='petal'||role==='ray')&&P.anchors&&P.anchors[id]){/* 2026-12-28 (Hadar, as in the "Too sensitive" reel): the leaves light up with each note of the person's piece; the pitch says which height of the plant (low notes, low leaves) */const gw=opt.glow,hy=clamp(P.anchors[id][1]/Math.max(1,P.height*1.1)),k=gw.v*Math.exp(-((hy-gw.h)*(hy-gw.h))/.05)*(role==='leaf'?1:.55);if(k>.01){cA=mix3(cA,[255,244,210],Math.min(.85,k*.8));cB=mix3(cB,[255,250,228],Math.min(.9,k));alpha=Math.min(1,alpha*(1+.6*k))}}
  if(opt.light){/* 2026-12-28 (lecturer brief §7): each voice of the score lights its own part. Melody phrase: one flower head
   (its petals and centre); bass: the roots; harmony: a slow tint across leaves and stem; dynamics: luminosity (slow). */
   const Lt=opt.light;if((role==='petal'||role==='ray'||role==='center'||role==='stamen')&&Lt.hv>.01&&(o.parent===Lt.head||(o.parent>=0&&O[o.parent]&&O[o.parent].parent===Lt.head))){const k=Math.min(1,Lt.hv);cA=mix3(cA,[255,240,214],.7*k);cB=mix3(cB,[255,248,232],.85*k);alpha=Math.min(1,alpha*(1+.7*k))}
   else if(role==='root'&&Lt.bass>.01){const k=Math.min(1,Lt.bass);cA=mix3(cA,[236,226,206],.55*k);cB=mix3(cB,[246,238,222],.7*k);alpha=Math.min(1,alpha*(1+.5*k))}
   if(Lt.harm&&(role==='leaf'||role==='sepal'||o.kind==='axis')){const h=Math.max(-1,Math.min(1,Lt.harm)),tc=h>0?[150,170,205]:[222,196,140],kk=.22*Math.abs(h);cA=mix3(cA,tc,kk);cB=mix3(cB,tc,kk)}
   if(Lt.lum){const m=1+Lt.lum;cA=cA.map(x=>Math.min(255,x*m));cB=cB.map(x=>Math.min(255,x*m))}}
  if(s.yellow||s.fade||s.necro){/* v5 lifecycle: senescent yellowing (leaves), pigment loss (petals), necrosis browning from the tip */const yl=s.yellow||0,fd=s.fade||0,nc=s.necro||0;
   if(yl){cA=mix3(cA,[196,170,72],yl*.75);cB=mix3(cB,[176,140,60],yl*.85)}if(fd){cA=mix3(cA,[226,214,196],fd*.55);cB=mix3(cB,[205,184,160],fd*.7);alpha*=1-.3*fd}if(nc){cB=mix3(cB,[88,62,40],Math.min(1,nc*1.1));cA=mix3(cA,[120,92,62],nc*.35)}}cC=mix3(G.rgb.center,G.rgb.tip,.3);
  fragA=s.frag*fragK;fineGrow=.35+.65*Math.min(1,s.g);fineDrop=clamp(s.dry*.5+s.loss*.25);traceA=s.trace*.95;reread=s.reread;aMul=alpha*(1-.35*s.dorm)*(o.kind==='root'?rootA:1);szBase=us*cam.scale*(role==='center'&&o.kind==='florets'?2.3:1);
  const gS=.22+.78*s.g,U=mode==='vein'?o.UV:o.U,lossCut=s.loss*.8,dGate=Math.min(1,s.matter)*dens,lGate=s.matter-1;
  if(o.kind==='axis'||o.kind==='root'){
   let pts,n,frm,w0=o.w0*(1-.25*s.dry)*(1+(s.thick||0)),w1=(o.w1||o.w0*.2)*(1-.25*s.dry)*(1+.5*(s.thick||0));
   if(o.kind==='axis'){
    let d0,side;if(o.parent<0){d0=o.d0;side=perp(d0)}else{const r_=add(mul(b1,Math.cos(o.az)),mul(b2,Math.sin(o.az)));d0=norm(add(mul(t,Math.cos(o.el)),mul(r_,Math.sin(o.el))));side=b1}
    const cv=o.cmode==='up'?[0,1,0]:o.cvec,dE=s.droop*(o.droopK!=null?o.droopK:1)+(o.droop0||0),sw=(1-.7*s.dorm)*.03*((window.SB_TEX&&SB_TEX.sway)||1)*(opt.swayK||1),yg=opt.nutate?Math.max(0,1-Math.min(1,s.g)):0,/* 2026-12-27 (Hadar: growth should move like something alive): while an axis is still lengthening its tip circles slowly (circumnutation) and leans more, settling as it matures */nu=yg>0?opt.nutate*.16*Math.sqrt(yg)*Math.min(1,s.g*6):0,swx=Math.sin(tau*.55+o.ph)*sw+nu*Math.sin(tau*.9+o.ph*3)+(opt.lean?opt.lean[0]:0),swz=Math.cos(tau*.47+o.ph)*sw+nu*Math.cos(tau*.9+o.ph*3)+(opt.lean?opt.lean[1]:0);
    const Lv=o.len*Math.min(1,s.g)*(1-.22*s.contract);n=o.segs+1;pts=new Float32Array(n*3);let q=o.parent<0?o.base:p;pts.set(q,0);
    frm=new Float32Array(n*6);
    for(let i=1;i<n;i++){const f=i/o.segs;const dir=norm([d0[0]+cv[0]*o.curv*f+o.rvec[0]*s.redirect*Math.max(0,f-.35)*1.6+swx*f*4,d0[1]+cv[1]*o.curv*f-dE*f*f*1.3,d0[2]+cv[2]*o.curv*f+o.rvec[2]*s.redirect*Math.max(0,f-.35)*1.6+swz*f*4]);q=add(q,mul(dir,Lv/o.segs));pts.set(q,i*3)}
    for(let i=0;i<n;i++){const j=Math.min(n-1,i+1),k=j-1;const d=norm([pts[j*3]-pts[k*3],pts[j*3+1]-pts[k*3+1],pts[j*3+2]-pts[k*3+2]]);const c1=norm(add(side,mul(d,-dot(side,d)))),c2=cross(d,c1);frm.set([...c1,...c2],i*6)}
    F[id]={pts,n,side,off,alpha}}
   else{pts=o.pts;n=pts.length/3;frm=o.frm}
   if(opt.anchors){const m=Math.floor(n/2)*3;opt.anchors[id]=[pts[m],pts[m+1],pts[m+2]];if(opt.anchorsOnly)continue}
   offx=off[0];offy=off[1];offz=off[2];fragS=6+(o.len||40)*.06;
   const vis=o.kind==='root'?s.g*(1-.45*s.contract):1;
   const run=(arr,layer)=>{for(let j=0;j<arr.length;j+=ST){const r=arr[j+3];if(layer?r>lGate:r>dGate)continue;const f=arr[j+2];if(f<lossCut)continue;const tt=arr[j];if(tt>vis)continue;
    const fi=tt*(n-1),i0=Math.min(n-2,Math.floor(fi)),q=fi-i0,th=arr[j+1],ct=Math.cos(th),st=Math.sin(th),fb=i0*6;
    let rad=lerp(w0,w1,tt)*(layer?1+arr[j+5]:1)*(o.kind==='root'?(1-tt*.6):1);const hr=arr[j+7];if(hr)rad+=hr;
    const x=lerp(pts[i0*3],pts[i0*3+3],q)+(frm[fb]*ct+frm[fb+3]*st)*rad,y=lerp(pts[i0*3+1],pts[i0*3+4],q)+(frm[fb+1]*ct+frm[fb+4]*st)*rad,z=lerp(pts[i0*3+2],pts[i0*3+5],q)+(frm[fb+2]*ct+frm[fb+5]*st)*rad;
    emit(x,y,z,f,arr[j+4],r,tt,hr?.6:1,layer)}};
   run(U,0);if(lGate>0)run(o.UL,1);
   if(mode==='vein'&&opt.ghost)continue;continue}
  // shedding of whole organs (petals, leaves, sepals): progressive with the loss level, so scrubbing is continuous
  if(role==='petal'||role==='ray'||role==='leaf'||role==='sepal'){const sa=Math.max(clamp((s.loss-o.thr)/.2),s.abs||0);if(sa>=.999){F[id]={off,alpha:0};continue}if(sa>0){off=[off[0]+o.fx*sa*30,off[1]-sa*sa*110,off[2]+o.fz*sa*30];alpha*=1-sa}}
  F[id]={off,alpha};offx=off[0];offy=off[1];offz=off[2];aMul=alpha*(1-.35*s.dorm);
  const r_=add(mul(b1,Math.cos(o.az||0)),mul(b2,Math.sin(o.az||0)));
  if(opt.anchors){const L=(o.L||o.R||0)*.45;opt.anchors[id]=[p[0]+r_[0]*L,p[1]+r_[1]*L,p[2]+r_[2]*L];if(opt.anchorsOnly)continue}
  if(o.kind==='lamina'){
   const isP=role==='petal'||role==='ray';const el=isP?lerp(.07,o.el,clamp(s.open))+Math.max(0,s.open-1)*.9+s.reflex*.45:o.el+s.droop*.3+(role==='sepal'?-s.contract*.4:0);
   const ce=Math.cos(el),se=Math.sin(el),d=norm(add(mul(t,ce),mul(r_,se))),nn=norm(add(mul(r_,-ce),mul(t,se))),ww=cross(d,nn);
   const L=o.L*gS*(1-.3*s.contract)*(1-.12*s.dry),W=o.W*gS*(1-.25*s.contract)*(1-.3*s.dry)*(1-.22*(s.curl||0));
   const cu=s.curl||0,bend=o.curl0-s.droop*1.0-s.reflex*.8+s.contract*.5+s.dry*.5+cu*1.9,cup=o.cup+s.dry*.5+s.contract*.3+cu*.7;
   const bx=p[0]+r_[0]*o.off*gS,by=p[1]+r_[1]*o.off*gS,bz=p[2]+r_[2]*o.off*gS;fragS=5+L*.35;
   const run=(arr,layer)=>{for(let j=0;j<arr.length;j+=ST){const r=arr[j+3];if(layer?r>lGate:r>dGate)continue;const f=arr[j+2];if(f<lossCut)continue;
    const sv=arr[j],u=arr[j+1],hw=arr[j+6]*W;let ax,ay,az,nx,ny,nz;
    if(Math.abs(bend)<1e-3){ax=d[0]*L*sv;ay=d[1]*L*sv;az=d[2]*L*sv;nx=nn[0];ny=nn[1];nz=nn[2]}
    else{const rr=L/bend,an=bend*sv,sa=Math.sin(an),ca=Math.cos(an);ax=d[0]*rr*sa+nn[0]*rr*(1-ca);ay=d[1]*rr*sa+nn[1]*rr*(1-ca);az=d[2]*rr*sa+nn[2]*rr*(1-ca);nx=nn[0]*ca-d[0]*sa;ny=nn[1]*ca-d[1]*sa;nz=nn[2]*ca-d[2]*sa}
    const lo=cup*u*u*hw+(layer?arr[j+5]*(.8+W*.04):0);
    emit(bx+ax+ww[0]*u*hw+nx*lo,by+ay+ww[1]*u*hw+ny*lo,bz+az+ww[2]*u*hw+nz*lo,f,arr[j+4],r,sv,1,layer)}};
   run(U,0);if(lGate>0)run(o.UL,1)}
  else if(o.kind==='filament'){const el=lerp(.05,o.el,clamp(s.open)),ce=Math.cos(el),se=Math.sin(el),d=norm(add(mul(t,ce),mul(r_,se)));const L=o.L*gS*(1-.3*s.contract);fragS=4+L*.3;
   const tip=add(add(p,mul(d,L)),mul(t,L*.15));
   for(const[arr,layer]of[[U,0],[o.UL,1]]){if(layer&&lGate<=0)continue;for(let j=0;j<arr.length;j+=ST){const r=arr[j+3];if(layer?r>lGate:r>dGate)continue;const f=arr[j+2];if(f<lossCut)continue;const tt=arr[j];
    if(tt<=1){const x=p[0]+d[0]*L*tt+t[0]*L*.15*tt*tt,y=p[1]+d[1]*L*tt+t[1]*L*.15*tt*tt,z=p[2]+d[2]*L*tt+t[2]*L*.15*tt*tt;emit(x,y,z,f,arr[j+4],r,tt*.5,.7,layer)}
    else{const th=arr[j+1],rr=o.head*arr[j+6];emit(tip[0]+(b1[0]*Math.cos(th)+b2[0]*Math.sin(th))*rr,tip[1]+(b1[1]*Math.cos(th)+b2[1]*Math.sin(th))*rr+o.head*.3,tip[2]+(b1[2]*Math.cos(th)+b2[2]*Math.sin(th))*rr,f,arr[j+4],r,1,1.2,layer)}}}}
  else if(o.kind==='disc'||o.kind==='florets'){const Rr=o.R*gS*(1-.25*s.contract),h=o.h*gS;fragS=4+Rr*.5;
   for(const[arr,layer]of[[U,0],[o.UL,1]]){if(layer&&lGate<=0)continue;for(let j=0;j<arr.length;j+=ST){const r=arr[j+3];if(layer?r>lGate:r>dGate)continue;const f=arr[j+2];if(f<lossCut)continue;const q=arr[j],th=arr[j+1],ct=Math.cos(th),st=Math.sin(th),hh=h*(1-q*q)+(layer?h*.4:0);
    emit(p[0]+(b1[0]*ct+b2[0]*st)*q*Rr+t[0]*hh,p[1]+(b1[1]*ct+b2[1]*st)*q*Rr+t[1]*hh,p[2]+(b1[2]*ct+b2[2]*st)*q*Rr+t[2]*hh,f,arr[j+4],r,q,1,layer)}}}}
 return count}

