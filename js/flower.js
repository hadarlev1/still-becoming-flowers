'use strict';
/* ===================================================================== genotype (identity)
   Archetypes are starting regions in one continuous genotype space, not templates. */
const ARCH={
 // R16s (Hadar 2026-12-29): the solitary cup opens wider, so the flower reads as open in a print and on screen
 solitary:{name:'Solitary cup',infl:'solitary',height:[200,280],stemW:[2,2.6],flowerSize:[42,56],merosity:[4,6],petalWhorls:[1,2],petalLW:[.9,1.3],petalWide:[.55,.7],petalFull:[.6,.9],cup:[.2,.45],openAngle:[64,80],reflex:[-.2,.1],zyg:[0,.1],center:'stamens',stamenN:[30,50],leafMode:'basal',leafN:[3,6],leafLen:[50,80],leafLW:[3,5],leafBend:[.6,1.2],lean:[0,.15],curve:[.1,.3]},
 raceme:{name:'Spike',infl:'raceme',height:[240,320],stemW:[2.2,3],flowerSize:[12,18],nFlowers:[12,20],merosity:[5,5],petalWhorls:[1,1],petalLW:[1,1.4],petalWide:[.5,.7],petalFull:[.6,.9],cup:[.8,1.2],openAngle:[25,40],reflex:[.2,.5],zyg:[.3,.6],center:'tube',leafMode:'alternate',leafN:[6,10],leafLen:[30,50],leafLW:[2,3.5],leafBend:[.4,.8],lean:[0,.1],curve:[0,.15]},
 umbel:{name:'Umbel dome',infl:'umbel',height:[160,230],stemW:[2.2,2.8],flowerSize:[6,9],nFlowers:[26,42],merosity:[5,6],petalWhorls:[1,1],petalLW:[1.2,1.6],petalWide:[.4,.6],petalFull:[.7,1],cup:[0,.3],openAngle:[70,85],reflex:[0,.3],zyg:[0,0],center:'stamens',stamenN:[5,6],leafMode:'opposite',leafN:[4,6],leafLen:[40,60],leafLW:[4,7],leafBend:[.3,.7],lean:[.05,.2],curve:[.1,.3]},
 cyme:{name:'Branching cyme',infl:'cyme',height:[170,240],stemW:[1.6,2.1],flowerSize:[18,26],branchDepth:[2,3],merosity:[5,5],petalWhorls:[1,1],petalLW:[1.5,2.2],petalWide:[.6,.8],petalFull:[.4,.7],cup:[.1,.3],openAngle:[70,88],reflex:[0,.2],zyg:[0,.15],center:'disc',leafMode:'opposite',leafN:[4,8],leafLen:[25,40],leafLW:[3,6],leafBend:[.2,.6],lean:[.1,.3],curve:[.2,.5]},
 pendant:{name:'Pendant bells',infl:'pendant',height:[180,240],stemW:[1.8,2.3],flowerSize:[14,20],nFlowers:[4,7],merosity:[6,6],petalWhorls:[1,1],petalLW:[1.8,2.4],petalWide:[.55,.75],petalFull:[.5,.8],cup:[.9,1.3],openAngle:[12,22],reflex:[-.3,0],zyg:[0,.05],center:'stamens',stamenN:[6,6],leafMode:'alternate',leafN:[4,7],leafLen:[45,70],leafLW:[5,9],leafBend:[.5,1],lean:[.3,.45],curve:[.7,1]},
 capitulum:{name:'Composite head',infl:'capitulum',height:[190,260],stemW:[2.2,2.8],flowerSize:[36,48],merosity:[13,21],petalWhorls:[1,1],petalLW:[4,6],petalWide:[.4,.6],petalFull:[.5,.8],cup:[-.1,.2],openAngle:[80,95],reflex:[0,.3],zyg:[0,0],center:'florets',leafMode:'alternate',leafN:[4,7],leafLen:[30,55],leafLW:[2,4],leafBend:[.3,.8],lean:[0,.15],curve:[.05,.25]}
};
const ARCH_KEYS=Object.keys(ARCH);   // the original six: comparisons, population and hybrids keep using these
/* Round 5 (brief §2): more structural families. Each changes the silhouette and the internal organisation, not only
   colour or size. The architectures follow documented plant forms [SCI: inflorescence and floral morphology,
   R3-10 / R3-11]; the numbers are ours [DES]. ARCH_ALL is the full vocabulary (Lab identity picker, Full Experience). */
Object.assign(ARCH,{
 corymb:{name:'Flat-topped corymb',infl:'corymb',height:[150,220],stemW:[2,2.6],flowerSize:[9,13],nFlowers:[12,20],merosity:[4,5],petalWhorls:[1,1],petalLW:[1,1.4],petalWide:[.6,.8],petalFull:[.7,1],cup:[0,.3],openAngle:[70,88],reflex:[0,.2],zyg:[0,.05],center:'stamens',stamenN:[10,20],leafMode:'alternate',leafN:[5,9],leafLen:[30,50],leafLW:[2.5,4],leafBend:[.3,.7],lean:[0,.15],curve:[.05,.2]},
 panicle:{name:'Open panicle',infl:'panicle',height:[220,300],stemW:[1.6,2.2],flowerSize:[7,10],nFlowers:[9,13],merosity:[5,6],petalWhorls:[1,1],petalLW:[1.2,1.8],petalWide:[.5,.7],petalFull:[.5,.8],cup:[.2,.5],openAngle:[50,70],reflex:[0,.2],zyg:[0,.1],center:'stamens',stamenN:[6,10],leafMode:'basal',leafN:[5,9],leafLen:[60,100],leafLW:[6,12],leafBend:[.6,1.2],lean:[.05,.2],curve:[.15,.35]},
 spike:{name:'Dense spike',infl:'spike',height:[230,320],stemW:[2.6,3.4],flowerSize:[6,9],nFlowers:[26,40],merosity:[4,4],petalWhorls:[1,1],petalLW:[1,1.4],petalWide:[.5,.7],petalFull:[.7,1],cup:[.4,.8],openAngle:[30,50],reflex:[0,.2],zyg:[.2,.4],center:'tube',leafMode:'alternate',leafN:[8,14],leafLen:[20,40],leafLW:[4,8],leafBend:[.2,.5],lean:[0,.08],curve:[0,.1]},
 whorled:{name:'Whorled tiers (lipped)',infl:'verticillaster',height:[200,280],stemW:[2,2.6],flowerSize:[10,14],nFlowers:[4,6],perTier:[6,10],merosity:[5,5],petalWhorls:[1,1],petalLW:[1.6,2.4],petalWide:[.5,.7],petalFull:[.6,.9],cup:[.3,.6],openAngle:[35,55],reflex:[.2,.5],zyg:[.75,.95],center:'tube',leafMode:'opposite',leafN:[6,10],leafLen:[30,50],leafLW:[2,3.5],leafBend:[.3,.7],lean:[0,.1],curve:[0,.15]},
 spathe:{name:'Spathe and spadix',infl:'spadix',height:[160,230],stemW:[3,4],flowerSize:[60,80],merosity:[1,1],petalWhorls:[1,1],petalLW:[1.5,2],petalWide:[.8,.95],petalFull:[.9,1],cup:[1.2,1.6],openAngle:[8,18],reflex:[-.2,0],zyg:[0,0],center:'spadix',leafMode:'basal',leafN:[3,5],leafLen:[80,120],leafLW:[1.6,2.4],leafBend:[.4,.8],lean:[.05,.15],curve:[.05,.2]},
 trumpet:{name:'Nodding trumpet with corona',infl:'nodding',height:[200,260],stemW:[2.2,2.8],flowerSize:[30,40],merosity:[6,6],petalWhorls:[1,1],petalLW:[1.2,1.6],petalWide:[.6,.8],petalFull:[.7,.95],cup:[0,.3],openAngle:[72,88],reflex:[0,.25],zyg:[0,.05],center:'corona',stamenN:[6,6],leafMode:'basal',leafN:[4,6],leafLen:[110,160],leafLW:[10,16],leafBend:[.2,.5],lean:[0,.1],curve:[.05,.15]},
 catkin:{name:'Hanging catkins',infl:'catkin',height:[150,220],stemW:[2.4,3.2],flowerSize:[4,6],nFlowers:[5,9],merosity:[1,1],petalWhorls:[0,0],petalLW:[1,1],petalWide:[.5,.5],petalFull:[.5,.5],cup:[0,0],openAngle:[30,30],reflex:[0,0],zyg:[0,0],center:'stamens',stamenN:[30,44],leafMode:'alternate',leafN:[3,6],leafLen:[25,40],leafLW:[1.6,2.2],leafBend:[.2,.4],lean:[.1,.3],curve:[.3,.6]},
 bracts:{name:'Coloured bracts',infl:'bract',height:[170,230],stemW:[2.2,2.8],flowerSize:[5,7],nFlowers:[3,6],bractN:[4,6],bractL:[38,54],merosity:[4,5],petalWhorls:[1,1],petalLW:[1.2,1.6],petalWide:[.5,.7],petalFull:[.6,.9],cup:[.4,.8],openAngle:[30,45],reflex:[0,.1],zyg:[0,.05],center:'stamens',stamenN:[4,6],leafMode:'opposite',leafN:[4,8],leafLen:[35,55],leafLW:[1.8,2.6],leafBend:[.2,.5],lean:[0,.15],curve:[.05,.2]},
 bowl:{name:'Open bowl, many stamens',infl:'solitary',height:[150,210],stemW:[2.4,3],flowerSize:[52,68],merosity:[5,8],petalWhorls:[2,3],petalLW:[.9,1.2],petalWide:[.65,.8],petalFull:[.8,1],cup:[.3,.6],openAngle:[55,72],reflex:[-.1,.1],zyg:[0,.05],center:'stamens',stamenN:[90,140],leafMode:'alternate',leafN:[4,7],leafLen:[60,90],leafLW:[1.8,2.6],leafBend:[.3,.6],lean:[0,.1],curve:[.05,.2]}
});
const ARCH_ALL=Object.keys(ARCH);
function makeGenotype(arch,seed,voice,couple){
 const R=rng(hash('geno',arch,seed,couple&&voice?voice.sig:0));
 const pick=r=>lerp(r[0],r[1],R()),pickI=r=>Math.round(lerp(r[0],r[1],R()));
 let A;
 if(arch==='hybrid'){A={};const base=ARCH[ARCH_KEYS[Math.floor(R()*6)]];for(const k in base){const src=ARCH[ARCH_KEYS[Math.floor(R()*6)]];A[k]=src[k]!==undefined?src[k]:base[k]}A.infl=base.infl;A.name='Hybrid · '+base.name.toLowerCase()+' base'}
 else A=ARCH[arch];
 const G={arch,seed,name:A.name,infl:A.infl,center:A.center,leafMode:A.leafMode};
 for(const k of['height','stemW','flowerSize','petalLW','petalWide','petalFull','cup','openAngle','reflex','zyg','leafLen','leafLW','leafBend','lean','curve'])G[k]=pick(A[k]);
 for(const k of['merosity','petalWhorls','leafN'])G[k]=pickI(A[k]);
 G.nFlowers=A.nFlowers?pickI(A.nFlowers):1;G.perTier=A.perTier?pickI(A.perTier):8;G.bractN=A.bractN?pickI(A.bractN):5;G.bractL=A.bractL?pick(A.bractL):40;G.branchDepth=A.branchDepth?pickI(A.branchDepth):2;G.stamenN=A.stamenN?pickI(A.stamenN):pickI([5,14]);
 if(G.infl==='capitulum'){G.center='florets';if(G.merosity<10)G.merosity=pickI([13,21]);G.petalLW=Math.max(G.petalLW,3.5)}
 else{if(G.center==='florets')G.center='disc';if(G.merosity>8)G.merosity=pickI([4,6])}
 if(G.infl==='umbel'||G.infl==='raceme')G.flowerSize=Math.min(G.flowerSize,G.infl==='umbel'?10:20);
 G.sepals=R()<.6?1:0;G.basalShoots=R()<.3?1:0;if(G.infl==='catkin'||G.infl==='spadix')G.sepals=0;
 if(couple&&voice){G.zyg=clamp(G.zyg+voice.pitchRange/160*.35);G.lean=clamp(G.lean+voice.meanTexture*.25,0,.6);G.curve+=(voice.phrases-2)*.08;G.leafN=Math.max(2,G.leafN+voice.pauses-1)}
 const hp=(R()<.82?(R()<.5?lerp(-50,55,R()):lerp(185,335,R())):lerp(55,185,R())+360)%360;
 G.col={petal:[hp,lerp(28,60,R()),lerp(60,80,R())],tip:[(hp+lerp(-30,30,R())+360)%360,lerp(22,52,R()),lerp(68,88,R())],
  center:[(hp+(R()<.5?lerp(150,210,R()):lerp(-45,45,R()))+360)%360,lerp(32,58,R()),lerp(38,60,R())],
  leaf:[lerp(70,150,R()),lerp(16,38,R()),lerp(34,50,R())],stem:[lerp(75,130,R()),lerp(14,30,R()),lerp(42,56,R())],root:[lerp(30,48,R()),lerp(12,26,R()),lerp(78,88,R())]};
 if(paletteChoice()==='botanical'){const C=botanicalColours(rng(hash('bcol',arch,seed)),G.col.root);G.pigment=C.pigment;delete C.pigment;G.col=C}
 G.rgb={};for(const k in G.col)G.rgb[k]=hsl(G.col[k]);
 G.temper=temperament(G);return G}
/* R6-13 botanical colour system. Flower colour comes from a few pigment families: anthocyanins (pink, red, magenta,
   purple, and rarely a violet-blue), carotenoids (yellow, orange), and the absence of pigment (white, cream) [SCI,
   textbook plant pigment biology]. True cyan, turquoise, mint and fluorescent green petals essentially do not occur;
   green flowers exist but are dull and pale (chlorophyll). The centre is pollen yellow, a dark anthocyanin eye, or a
   deeper tone of the petal; never the complementary hue. Tips are the same family, lighter or deeper (a gradient, not a
   second colour). Leaves sit in a narrow green band with varied value; stems follow the leaf and sometimes redden.
   Family weights and ranges are [DES]. The old full colour wheel stays selectable in System Mapping (colour-palette). */
const PIGMENT=[
 {id:'white',w:.2,h:[38,58],s:[8,28],l:[86,94]},
 {id:'yellow',w:.2,h:[40,56],s:[60,85],l:[58,72]},
 {id:'orange',w:.07,h:[18,36],s:[62,82],l:[56,66]},
 {id:'red',w:.07,h:[346,360],s:[50,68],l:[34,44],tipUp:true,eye:.7},/* R6-13b (Hadar: the reds looked less real): crimson rather than tomato, deeper, lighter thin edges, mostly a dark eye */
 {id:'pink',w:.17,h:[330,352],s:[38,62],l:[68,82]},
 {id:'magenta',w:.1,h:[305,330],s:[38,60],l:[46,62]},
 {id:'purple',w:.1,h:[268,298],s:[28,48],l:[46,62]},
 {id:'violet-blue',w:.05,h:[232,258],s:[30,50],l:[56,70]},
 {id:'green',w:.03,h:[64,90],s:[16,28],l:[62,74]}];
function paletteChoice(){return window.SB&&SB.mapping&&SB.mapping.choice('colour-palette')||'botanical'}
function pickPigment(x){let a=0;for(const f of PIGMENT){a+=f.w;if(x<a)return f}return PIGMENT[PIGMENT.length-1]}
function botanicalColours(R,root,fam){const f=fam||pickPigment(R()),L=(r,k=R())=>lerp(r[0],r[1],k);
 const h=(L(f.h)+360)%360,sat=L(f.s),lig=L(f.l);
 const deeper=f.tipUp?false:R()<.55;const tip=[(h+lerp(-8,8,R())+360)%360,clamp(sat+(deeper?8:-10),4,90),clamp(lig+(deeper?-12:(f.tipUp?14:10)),30,96)];
 const cr=f.eye?(R()<f.eye?.6:.1):R();let center;
 if(cr<.55)center=[lerp(40,52,R()),lerp(55,80,R()),lerp(46,60,R())];              // pollen yellow
 else if(cr<.8)center=[(lerp(300,350,R())+360)%360,lerp(30,55,R()),lerp(f.eye?10:18,f.eye?18:30,R())]; // dark anthocyanin eye
 else center=[h,clamp(sat+12,10,90),clamp(lig-22,20,70)];                            // a deeper tone of the petal
 if(f.id==='white'||f.id==='green')if(cr>=.55)center=[lerp(42,54,R()),lerp(55,78,R()),lerp(46,58,R())];
 const lh=lerp(78,112,R()),leaf=[lh,lerp(18,36,R()),lerp(26,42,R())];
 const stem=R()<.2?[(lerp(350,375,R()))%360,lerp(18,30,R()),lerp(34,44,R())]:[lh+lerp(-6,10,R()),clamp(leaf[1]-4,10,40),leaf[2]+lerp(2,8,R())];
 return{petal:[h,sat,lig],tip,center,leaf,stem,root:root||[lerp(30,48,R()),lerp(12,26,R()),lerp(78,88,R())],pigment:f.id}}
/* How this anatomy tends to respond. Derived from structure, not from a label. [DES], loosely informed by
   [SCI] observations: heavy heads on thin stems bend; many-flowered inflorescences shed florets; indeterminate
   inflorescences keep producing; rosette/geophyte habits retreat to the base; composite heads close. */
function temperament(G){const fs=G.infl==='umbel'?G.flowerSize*3:G.flowerSize;return{
 droop:+(lerp(.6,1.5,clamp(fs/(G.stemW*20)))+(G.infl==='pendant'||G.infl==='catkin'||G.infl==='nodding'?.4:0)).toFixed(2),
 shed:G.infl==='umbel'||G.infl==='raceme'||G.infl==='spike'||G.infl==='corymb'||G.infl==='panicle'||G.infl==='catkin'?1.3:G.infl==='capitulum'?1:.8,
 dormancy:G.leafMode==='basal'?1.3:.9,
 contract:+(clamp(G.cup+.6,.5,1.5)+(G.infl==='capitulum'?.4:0)).toFixed(2),
 fragment:G.infl==='umbel'||G.infl==='capitulum'?1.25:.9,
 redirect:+(lerp(.7,1.4,clamp(G.height/(G.stemW*120)))+(G.infl==='cyme'?.3:0)).toFixed(2),
 dry:+lerp(.8,1.3,clamp(G.petalLW/3)).toFixed(2),densify:1,open:+lerp(.8,1.2,1-clamp(G.cup)*.5).toFixed(2),
 newGrowth:G.infl==='cyme'||G.infl==='raceme'?1.4:.9}}

/* ===================================================================== anatomy builder
   One grammar for every archetype: axes carry phytomers (leaves, pedicels, flowers); flowers are whorls of
   laminae + a centre; roots come from the voice. Organs that do not exist yet are "latent" (dormant buds) and can
   be activated later by experiences: this is how new structures appear without replacing the flower. */
function build(G,voice,imported,rootsFirst){
 const R=rng(hash('build',G.seed,G.arch));const M=12;
 const P={G,voice,organs:[],regions:{},groups:[],M,height:G.height,rootDepth:40,rootsFirst:rootsFirst||(G.coupling&&G.coupling!=='separate')||!!(voice&&voice.contour)};
 const add=o=>{o.id=P.organs.length;o.thr=.12+R()*.78;o.ph=R()*TAU;o.useed=hash('u',G.seed,o.id);o.fx=R()-.5;o.fz=R()-.5;o.rvec=norm([R()-.5,0,R()-.5]);o.latent=o.latent??null;o.rel=o.rel??0;P.organs.push(o);(P.regions[o.region]=P.regions[o.region]||[]).push(o.id);return o};
 const group=(regions,kind)=>{const g={id:P.groups.length,regions,kind:kind||'bud'};P.groups.push(g);return g.id};const FL=[];
 const la=R()*TAU,d0=norm([Math.cos(la)*G.lean,1,Math.sin(la)*G.lean]),b1=perp(d0),b2=cross(d0,b1),ca=R()*TAU;
 const stem=add({kind:'axis',role:'stem',parent:-1,base:[0,0,0],d0,cvec:vadd(mul(b1,Math.cos(ca)),mul(b2,Math.sin(ca))),len:G.height,segs:28,w0:G.stemW,w1:G.stemW*.55,curv:G.curve,birth:M*.12,grow:M*.45,region:'stem'});
 const fb=M*.55;
 function axis(par,at,az,el,len,w0,region,birth,o={}){return add(Object.assign({kind:'axis',role:'pedicel',parent:par.id,at,az,el,len,segs:Math.max(3,Math.round(len/10)),w0,w1:w0*.7,cmode:'up',curv:.25,birth,grow:M*.15,region},o))}
 function flower(par,size,region,birth,lat,rel){
  const n=G.merosity,dorsal=R()*TAU,L0={latent:lat,rel:rel||0},fg=M*.25;if(lat==null)FL.push({par,size,region,birth,dorsal});
  if(G.sepals||G.center==='florets')for(let k=0;k<(G.center==='florets'?Math.max(8,n>>1):n);k++){const L=size*(G.center==='florets'?.28:.42);
   add(Object.assign({kind:'lamina',role:'sepal',parent:par.id,at:1,az:k/n*TAU+PI/n+dorsal,el:(G.openAngle*.6+22)*RAD,L,W:L/2.2,wide:.42,full:.8,cup:.25,curl0:-.15,off:size*.04,region,birth,grow:fg},L0))}
  for(let w=0;w<G.petalWhorls;w++)for(let k=0;k<n;k++){const az=k/n*TAU+w*PI/n+dorsal+(R()-.5)*.08,cz=Math.cos(az-dorsal),zf=1+G.zyg*.55*cz;const L=size*(1-.16*w)*zf*(.92+R()*.16);
   add({kind:'lamina',role:G.center==='florets'?'ray':'petal',parent:par.id,at:1,az,el:(G.openAngle-w*8+G.zyg*16*cz)*RAD,L,W:L/G.petalLW,wide:G.petalWide,full:G.petalFull,cup:G.cup*.5,curl0:-G.reflex,off:size*(G.center==='florets'?.3:.05),region,birth:birth+M*.02*w,grow:fg,latent:lat,rel:(rel||0)+M*.02*w})}
  const cb=birth+M*.03;
  if(G.center==='stamens'||G.center==='tube'){const ns=G.center==='tube'?3:G.stamenN;for(let k=0;k<ns;k++)add({kind:'filament',role:'stamen',parent:par.id,at:1,az:R()*TAU,el:(8+R()*26)*RAD,L:size*(.22+R()*.16),head:Math.max(.8,size*.025),region,birth:cb,grow:fg,latent:lat,rel:(rel||0)+M*.03})}
  if(G.center==='disc'||G.center==='tube')add({kind:'disc',role:'center',parent:par.id,at:1,R:size*(G.center==='tube'?.12:.2),h:size*(G.center==='tube'?.15:.06),region,birth:cb,grow:fg,latent:lat,rel:(rel||0)+M*.03});
  if(G.center==='corona'){const nc=14;for(let k=0;k<nc;k++)add({kind:'lamina',role:'petal',parent:par.id,at:1,az:k/nc*TAU+dorsal,el:16*RAD,L:size*.55,W:size*.34,wide:.95,full:1,cup:1.25,curl0:.3,off:size*.04,region,birth:cb,grow:fg,latent:lat,rel:(rel||0)+M*.03,corona:1});
   for(let k=0;k<6;k++)add({kind:'filament',role:'stamen',parent:par.id,at:1,az:R()*TAU,el:(4+R()*8)*RAD,L:size*.3,head:Math.max(.8,size*.03),region,birth:cb,grow:fg,latent:lat,rel:(rel||0)+M*.03})}
  if(G.center==='spadix'){const col=add({kind:'axis',role:'pedicel',parent:par.id,at:1,az:dorsal+PI,el:8*RAD,len:size*.62,segs:8,w0:size*.07,w1:size*.05,cmode:'up',curv:.05,birth:cb,grow:fg,region,latent:lat,rel:(rel||0)+M*.03});
   for(let k=0;k<54;k++)add({kind:'filament',role:'stamen',parent:col.id,at:.08+.9*k/54,az:k*2.39996,el:(70+R()*15)*RAD,L:size*.045,head:Math.max(.7,size*.012),region,birth:cb,grow:fg,latent:lat,rel:(rel||0)+M*.03})}
  if(G.center==='florets')add({kind:'florets',role:'center',parent:par.id,at:1,R:size*.3,h:size*.1,n:Math.round(size*size*.3),region,birth:cb,grow:fg,latent:lat,rel:(rel||0)+M*.03})}
 // ---- inflorescence architecture
 const S=G.flowerSize,golden=2.39996;
 if(G.infl==='solitary'||G.infl==='capitulum'){flower(stem,S,'crown',fb)}
 else if(G.infl==='raceme'){const n=G.nFlowers;for(let i=0;i<n;i++){const at=lerp(.5,.985,i/(n-1));const p=axis(stem,at,i*golden,(55+R()*10)*RAD,S*.8,.7,i>n*.62?'crown':'blooms',fb+i*M*.012);flower(p,S*(1-.25*i/n),p.region,fb+i*M*.012+M*.02)}}
 else if(G.infl==='umbel'){const n=G.nFlowers;for(let i=0;i<n;i++){const q=Math.sqrt((i+.5)/n);const p=axis(stem,1,i*golden,q*72*RAD,S*5.5*(1-.12*q),.55,q<.55?'crown':'blooms',fb+q*M*.05,{curv:.1});flower(p,S,p.region,fb+q*M*.05+M*.02)}}
 else if(G.infl==='corymb'){
  for(let i=0;i<G.nFlowers;i++){
   const q=(i+.5)/G.nFlowers, at=lerp(.68,.96,q), rise=G.height*(1.02-at), spread=lerp(G.height*.22,G.height*.035,q);
   const p=axis(stem,at,i*golden,Math.atan2(spread,rise)/RAD,Math.hypot(spread,rise),.63,'crown',fb+i*M*.009,{curv:0});
   flower(p,S*(1-.18*q),'crown',fb+i*M*.009+M*.02);
  }
 }
 else if(G.infl==='panicle'){
  for(let i=0;i<G.nFlowers;i++){
   const q=i/Math.max(1,G.nFlowers-1), az=i*golden, birth=fb+i*M*.011, region=q>.65?'crown':'blooms';
   const branch=axis(stem,lerp(.48,.97,q),az,lerp(52,28,q),G.height*lerp(.28,.07,q),.9,region,birth,{role:'branch'});
   flower(branch,S*lerp(1,.72,q),region,birth+M*.04);
   for(let j=1;j<=2;j++){
    const side=axis(branch,.31*j,az+j*2.3,39,G.height*lerp(.08,.025,q),.48,region,birth+M*.02*j);
    flower(side,S*.72,region,birth+M*.05+M*.02*j);
   }
  }
 }
 else if(G.infl==='spike'){
  for(let i=0;i<G.nFlowers;i++){
   const q=i/Math.max(1,G.nFlowers-1), birth=fb+i*M*.009, region=q>.65?'crown':'blooms';
   const attachment=axis(stem,lerp(.55,.98,q),i*golden,71,G.stemW*.78,.4,region,birth,{curv:0});
   flower(attachment,S*lerp(1,.48,q),region,birth+M*.01);
  }
 }
 else if(G.infl==='cyme'){
  const fork=(par,depth,len,region)=>{const a=R()*TAU;flower(par,S*(depth===G.branchDepth?1:.75),region,fb+(G.branchDepth-depth)*M*.04);if(depth<=0)return;
   for(let k=0;k<2;k++){const ax=axis(par,1,a+k*PI+(R()-.5)*.5,(28+R()*16)*RAD,len,Math.max(.6,par.w0*.7),'stem',fb-M*.08+(G.branchDepth-depth)*M*.04,{role:'branch',curv:.35});fork(ax,depth-1,len*.62,'blooms')}};
  fork(stem,G.branchDepth,G.height*.32,'crown')}
 else if(G.infl==='pendant'){const n=G.nFlowers;for(let i=0;i<n;i++){const at=lerp(.55,.97,i/(n-1||1));const p=axis(stem,at,i*golden+(R()-.5)*.6,(65+R()*20)*RAD,S*1.3,.6,i===n-1?'crown':'blooms',fb+i*M*.02,{droop0:1.7,curv:0});flower(p,S*(.85+R()*.3),p.region,fb+i*M*.02+M*.02)}}
 else if(G.infl==='verticillaster'){   // tiers of flowers in rings at the upper nodes; lipped (zygomorphic) flowers facing out
  const T=G.nFlowers;for(let t=0;t<T;t++){const at=lerp(.45,.97,t/Math.max(1,T-1)),region=t>=T-2?'crown':'blooms',b=fb+t*M*.03;
   for(let k=0;k<G.perTier;k++){const p=axis(stem,at,k/G.perTier*TAU+t*.4,(62+R()*12)*RAD,S*.9,.45,region,b,{curv:.05});flower(p,S*(1-.2*t/T),region,b+M*.02)}}}
 else if(G.infl==='spadix'){flower(stem,S,'crown',fb)}   // one hooded bract (the spathe, merosity 1) around a column of tiny flowers
 else if(G.infl==='nodding'){const p=axis(stem,1,R()*TAU,(80+R()*10)*RAD,S*.9,.8,'crown',fb,{droop0:1.15,curv:0});flower(p,S,'crown',fb+M*.02)}
 else if(G.infl==='catkin'){const n=G.nFlowers;for(let i=0;i<n;i++){const at=lerp(.55,.98,i/Math.max(1,n-1)),region=i>=n-2?'crown':'blooms',b=fb+i*M*.015;
   const c=axis(stem,at,i*golden,(112+R()*28)*RAD,S*11*(.8+R()*.4),.55,region,b,{droop0:.6,curv:.05});
   for(let k=0;k<G.stamenN;k++){const q=(k+.5)/G.stamenN;add({kind:'filament',role:'stamen',parent:c.id,at:.12+.86*q,az:k*golden,el:(55+R()*30)*RAD,L:S*.55,head:Math.max(.7,S*.12),region,birth:b+M*.02,grow:M*.2});
    if(k%3===0)add({kind:'lamina',role:'sepal',parent:c.id,at:.12+.86*q,az:k*golden+.6,el:60*RAD,L:S*.45,W:S*.3,wide:.6,full:.9,cup:.4,curl0:0,off:0,region,birth:b+M*.02,grow:M*.2})}}}
 else if(G.infl==='bract'){   // small true flowers in the middle; the colour comes from large bracts around them
  for(let k=0;k<G.bractN;k++){const az=k/G.bractN*TAU+(R()-.5)*.2;add({kind:'lamina',role:'petal',parent:stem.id,at:1,az,el:(68+R()*10)*RAD,L:G.bractL*(.85+R()*.3),W:G.bractL/1.5,wide:.7,full:.95,cup:.2,curl0:-.05,off:S*.3,region:'crown',birth:fb,grow:M*.3,bract:1})}
  for(let i=0;i<G.nFlowers;i++){const p=axis(stem,1,i*golden,(10+R()*25)*RAD,S*1.6,.35,'crown',fb+M*.03,{curv:0});flower(p,S,'crown',fb+M*.05)}}
 // ---- leaves (phytomers on the main axis)
 const leaf=(par,at,az,el,L,region,birth,lat,rel)=>add({kind:'lamina',role:'leaf',parent:par.id,at,az,el,L,W:L/G.leafLW,wide:lerp(.3,.55,R()),full:.8,cup:.18,curl0:-G.leafBend*.55,off:G.stemW*1.2,region,birth,grow:M*.3,latent:lat??null,rel:rel||0});
 if(G.leafMode==='basal'){for(let i=0;i<G.leafN;i++)leaf(stem,.005,i*golden,(55+R()*20)*RAD,G.leafLen*(.8+R()*.4),'leaves',M*.15+i*M*.02)}
 else if(G.leafMode==='alternate'){for(let i=0;i<G.leafN;i++)leaf(stem,lerp(.06,.55,i/Math.max(1,G.leafN-1)),i*golden,(42+R()*16)*RAD,G.leafLen*(1-.4*i/G.leafN),'leaves',M*.15+i*M*.03)}
 else{for(let i=0;i<G.leafN;i+=2){const at=lerp(.08,.5,i/Math.max(1,G.leafN)),az=(i/2)*PI/2;for(const s of[0,PI])leaf(stem,at,az+s,(45+R()*15)*RAD,G.leafLen*(1-.3*i/G.leafN),'leaves',M*.15+i*M*.03)}}
 // ---- latent structures (dormant buds), activated only by history
 {const g=group(['stem','crown','blooms'],'lateral shoot');const at=lerp(.3,.5,R()),rel=0;const sh=axis(stem,at,R()*TAU,40*RAD,G.height*.38,G.stemW*.6,'stem',0,{role:'branch',latent:g,rel,curv:.45,grow:M*.4});
  leaf(sh,.35,R()*TAU,50*RAD,G.leafLen*.6,'leaves',0,g,M*.15);flower(sh,S*.7,'blooms',0,g,M*.3)}
 {const g=group(['roots','leaves','stem'],'basal shoot');const az=R()*TAU;const sh=add({kind:'axis',role:'stem',parent:-1,base:[Math.cos(az)*9,0,Math.sin(az)*9],d0:norm([Math.cos(az)*.35,1,Math.sin(az)*.35]),cvec:[0,1,0],len:G.height*.5,segs:14,w0:G.stemW*.7,w1:G.stemW*.4,curv:.15,birth:0,grow:M*.5,region:'stem',latent:g,rel:0});
  leaf(sh,.01,az+1,60*RAD,G.leafLen*.7,'leaves',0,g,M*.1);leaf(sh,.02,az-1.4,65*RAD,G.leafLen*.6,'leaves',0,g,M*.15);flower(sh,S*.6,'blooms',0,g,M*.4)}
 {const g=group(['leaves','stem'],'leaf pair');const at=lerp(.55,.75,R());for(const s of[0,PI])leaf(stem,at,R()*TAU+s,48*RAD,G.leafLen*.55,'leaves',0,g,M*.05)}
 {const g=group(['crown','blooms'],'extra flower');const tip=P.organs.filter(o=>o.kind==='axis'&&o.role==='pedicel');const par=tip.length?tip[Math.floor(R()*tip.length)]:stem;const ax=axis(par.role==='pedicel'?stem:par,G.infl==='umbel'||G.infl==='solitary'||G.infl==='capitulum'?.93:.8,R()*TAU,38*RAD,S*2.2,.7,'blooms',0,{latent:g,rel:0});flower(ax,S*.7,'blooms',0,g,M*.15)}
 buildRoots(P,voice,imported,R);
 // (added after the roots so every v0 organ, roots included, keeps its exact identity for the same seed)
 // v1: more dormant structures, so new growth can emerge near where an experience lands
 {const g=group(['stem','blooms','leaves'],'second lateral shoot');const at=lerp(.6,.8,R());const sh=axis(stem,at,R()*TAU,48*RAD,G.height*.26,G.stemW*.5,'stem',0,{role:'branch',latent:g,rel:0,curv:.5,grow:M*.35});
  leaf(sh,.4,R()*TAU,50*RAD,G.leafLen*.5,'leaves',0,g,M*.12);flower(sh,S*.6,'blooms',0,g,M*.28)}
 {const g=group(['leaves'],'low leaves');for(let k=0;k<3;k++)leaf(stem,G.leafMode==='basal'?.006:lerp(.04,.2,R()),R()*TAU,(55+R()*15)*RAD,G.leafLen*(.5+R()*.3),'leaves',0,g,k*M*.04)}
 // new petals: an inner whorl inside up to two existing flowers (crown first)
 const fl=[...FL].sort((a,b)=>(a.region==='crown'?0:1)-(b.region==='crown'?0:1)).slice(0,G.infl==='umbel'||G.infl==='raceme'?3:2);
 for(const f of fl){const g=group([f.region],'new petals');const n=G.merosity;for(let k=0;k<n;k++){const az=(k+.5)/n*TAU+f.dorsal;const L=f.size*.62*(.92+R()*.16);
  add({kind:'lamina',role:G.center==='florets'?'ray':'petal',parent:f.par.id,at:1,az,el:(G.openAngle-16)*RAD,L,W:L/G.petalLW,wide:G.petalWide,full:G.petalFull,cup:G.cup*.6,curl0:-G.reflex*.5,off:f.size*(G.center==='florets'?.22:.03),region:f.region,birth:0,grow:M*.2,latent:g,rel:k*M*.01})}}
 computeAnchors(P);
 return P}
/* Rest-pose position of every organ (and every dormant bud group), used to measure how far an experience reaches. */
function computeAnchors(P){const S=P.organs.map(()=>({g:1,open:1,droop:0,contract:0,loss:0,dry:0,dorm:0,frag:0,matter:1,trace:0,reread:0,redirect:0,reflex:0}));
 const A=new Array(P.organs.length);const cam={ox:0,oy:0,scale:1,cx:0,cy:0,cz:0,cyw:1,syw:0,cp:1,sp:0,foc:900};
 drawPlant(P,S,cam,{clip:[0,0,0,0]},{mode:'matter',us:1,dens:1,tau:0,anchors:A,anchorsOnly:true,glyphs:[]});
 for(let i=0;i<A.length;i++)if(!A[i])A[i]=[0,0,0];P.anchors=A;
 for(const g of P.groups){const ids=P.organs.filter(o=>o.latent===g.id).map(o=>o.id);const c=[0,0,0];for(const id of ids){c[0]+=A[id][0];c[1]+=A[id][1];c[2]+=A[id][2]}g.anchor=ids.length?c.map(v=>v/ids.length):[0,0,0];g.n=ids.length}}
function buildRoots(P,v,imported,R){
 const G=P.G,M=P.M;let maxDepth=40;
 // v2: when roots must exist before (and independently of) the shoot, they get their own random stream and a fixed
 // reference size, so the same recording always grows the same roots whatever flower grows above them.
 const own=!!P.rootsFirst;if(own)R=rng(hash('roots',v.sig||0));const Href=own?240:G.height;
 const pushRoot=(pts,w0,birth,grow,lat,rel)=>{const a=new Float32Array(pts.flat());let len=0;for(let i=3;i<a.length;i+=3)len+=Math.hypot(a[i]-a[i-3],a[i+1]-a[i-2],a[i+2]-a[i-1]);for(let i=1;i<a.length;i+=3)maxDepth=Math.max(maxDepth,-a[i]);
  const o={kind:'root',role:'root',parent:-1,pts:a,len,w0,birth,grow,region:'roots',latent:lat??null,rel:rel||0};o.id=P.organs.length;o.thr=R();o.ph=R()*TAU;o.useed=hash('u',G.seed,o.id);o.fx=0;o.fz=0;o.rvec=[1,0,0];P.organs.push(o);(P.regions.roots=P.regions.roots||[]).push(o.id);return o};
 if(imported&&imported.branches){let md=1;for(const b of imported.branches)for(const p of b.pts)md=Math.max(md,p[1]);const k=G.height*.5/(imported.v4?imported.ext:md);
  if(imported.timed){// v3: roots grown from a recording, frame by frame; births follow the order in which they grew (span M*.3)
   const T=M*.3;imported.branches.forEach(b=>{if(b.pts.length<2)return;const o=pushRoot(b.pts.map(p=>[p[0]*k,-p[1]*k,p[2]*k]),Math.max(.12,(b.pts[0][3]||1)*k*1.4),T*b.t0,Math.max(.04,T*(b.t1-b.t0)));o.gen=b.gen;o.wv=b.pts.map(p=>p[3])});
   for(const h of imported.hairs||[]){const o=pushRoot(h.pts.map(p=>[p[0]*k,-p[1]*k,p[2]*k]),.12,T*h.t0,.06);o.gen=5}}
  else imported.branches.forEach((b,i)=>{if(b.pts.length<2)return;pushRoot(b.pts.map(p=>[p[0]*k,-p[1]*k,p[2]*k]),Math.max(.35,(b.pts[0][3]||1)*.7),M*.35*i/imported.branches.length,M*.1)});}
 else{
  const depth=Href*lerp(.3,.55,clamp((v.duration-.5)/2)),prim=clamp(v.phrases+1+Math.floor(v.onsets/5),2,7);
  const bp=.05+clamp((v.meanCentroidHz-500)/2500)*.1+v.meanTexture*.08,wav=v.pitchRange/160,thick=lerp(.8,2.2,v.meanAmplitude);
  const grow=(start,dir,len,gen,birth,lat,rel)=>{const n=Math.max(4,Math.round(len/6)),pts=[start];let p=start,d=dir;const kids=[];
   for(let i=1;i<=n;i++){d=norm(add(add(d,[0,-.06*(gen?.4:1),0]),[(R()-.5)*(.15+v.meanTexture*.3)+Math.sin(i*.7+gen)*wav*.12,(R()-.5)*.08,(R()-.5)*(.15+v.meanTexture*.3)+Math.cos(i*.6)*wav*.12]));
    p=add(p,mul(d,len/n));pts.push(p);if(gen<2&&i>2&&i<n-1&&R()<bp*(gen?0.5:1)*3)kids.push([p,d,i/n])}
   const g=gen===0?M*.25:M*.15;pushRoot(pts,thick*(gen===0?1:gen===1?.5:.28),birth,g,lat,rel);
   for(const[kp,kd,f]of kids){const ax=perp(kd),nd=norm(rotv(rotv(kd,ax,(R()<.5?-1:1)*(.9+R()*.5)),kd,R()*TAU));grow(kp,nd,len*(.3+R()*.3),gen+1,birth+f*g,lat,(rel||0)+(lat!=null?f*g:0))}};
  if(v.contour)rootsFromContour(P,v,R,depth,thick,grow);
  else for(let k=0;k<prim;k++){const a=k*2.39996+R()*.5,sp=.35+v.meanAmplitude*.8;grow([Math.cos(a)*2,-2,Math.sin(a)*2],norm([Math.cos(a)*sp,-1,Math.sin(a)*sp]),depth*(.7+R()*.5),0,M*.3*k/prim,null)}
  for(const[kind,dy,dv,lenF]of[['shallow roots',3,-.25,.5],['deep roots',14,-1.1,.6]]){const g={id:P.groups.length,regions:['roots'],kind};P.groups.push(g);
   for(let k=0;k<2;k++){const a=R()*TAU;grow([Math.cos(a)*4,-dy-R()*6,Math.sin(a)*4],norm([Math.cos(a)*1.2,dv,Math.sin(a)*1.2]),depth*lenF,1,0,g.id,k*M*.08)}}}
 if(own){const k=clamp(G.height/240,.6,1.3)*.85;let md=0;for(const o of P.organs){if(o.kind!=='root')continue;for(let i=0;i<o.pts.length;i++)o.pts[i]*=k;o.len*=k;o.w0*=Math.sqrt(k);for(let i=1;i<o.pts.length;i+=3)md=Math.max(md,-o.pts[i])}maxDepth=md;P._md=0}
 P.rootDepth=Math.max(maxDepth,P._md||0)+6}
/* Roots written by a real recording (v2). Each voiced segment of the name becomes one primary root, in speaking order;
   its length follows the segment's duration, its thickness the loudness envelope, its sideways wander the pitch contour
   inside that segment, how far it spreads the spectral brightness; side roots start where the recording has onsets.
   [DES] All of this is generative material, not interpretation: nothing here reads character or emotion. */
function rootsFromContour(P,v,R,depth,thick,grow){const C=v.contour,M=P.M,K=C.env.length;
 // smooth the envelope, then every syllable-like loudness peak becomes one primary root (min 3, max 8)
 const E=C.env.map((e,k)=>(C.env[Math.max(0,k-1)]+2*e+C.env[Math.min(K-1,k+1)])/4),mx=Math.max(...E,1e-6);let pk=[];
 for(let k=1;k<K-1;k++)if(E[k]>=E[k-1]&&E[k]>E[k+1]&&E[k]>mx*.3&&(!pk.length||k-pk[pk.length-1]>=4))pk.push(k);
 if(pk.length<3){const add_=[];for(const sg of C.segs)add_.push(Math.round((sg[0]+sg[1])/2*(K-1)));for(let q=0;pk.length+add_.length<3;q++)add_.push(Math.round((q+.5)/3*(K-1)));pk=[...new Set([...pk,...add_])].sort((a,b)=>a-b)}
 pk=pk.slice(0,8);const pm=v.meanPitchHz||150,pr=Math.max(25,v.pitchRange||40),bp=.05+clamp((v.meanCentroidHz-500)/2500)*.1+v.meanTexture*.08;
 pk.forEach((k,i)=>{const lo=i?Math.round((pk[i-1]+k)/2):0,hi=i<pk.length-1?Math.round((k+pk[i+1])/2):K-1,a=lo/(K-1),b=hi/(K-1),u0=k/(K-1);
  let cm=0,q=0;for(let x=lo;x<=hi;x++){cm+=C.cent[x];q++}cm/=q||1;const amp=E[k]/mx;
  const spread=.3+clamp((cm-600)/2400)*.9,az=i*2.39996+(R()-.5)*.3,len=depth*(.55+.75*amp)*(.8+.4*(hi-lo)/(K/pk.length)),n=Math.max(6,Math.round(len/6));
  let d=norm([Math.cos(az)*spread,-1,Math.sin(az)*spread]),p=[Math.cos(az)*2,-2,Math.sin(az)*2];const pts=[p],side=perp(d),kids=[];
  for(let j=1;j<=n;j++){const u=a+(b-a)*j/n,ki=Math.round(u*(K-1)),pz=C.pitch[ki],dev=pz>0?(pz-pm)/pr:0;
   d=norm(add(add(d,[0,-.05,0]),add(mul(side,dev*.2),[(R()-.5)*.1,0,(R()-.5)*.1])));p=add(p,mul(d,len/n));pts.push(p);
   const onset=C.onsets.some(o=>o>a+(b-a)*(j-1)/n&&o<=u);if(j>2&&j<n-1&&(onset||R()<bp*1.6))kids.push([p,d,j/n,onset?1:.5])}
  const o0=P.organs.length,birth=M*.3*u0;growPath(P,pts,lerp(.7,2.2,amp)*(thick/1.6),birth,M*.25,R);
  for(const[kp,kd,f,s_]of kids){const ax=perp(kd);let nd=norm(rotv(rotv(kd,ax,(R()<.5?-1:1)*(.9+R()*.5)),kd,R()*TAU));nd=norm([nd[0],Math.min(nd[1],-.2),nd[2]]);grow(kp,nd,len*(.25+.3*s_*amp+.15*R()),1,birth+f*M*.25,null,0)}
  for(let id=o0;id<P.organs.length;id++)P.organs[id].seg=i});
 P.rootSegs=pk.length}
function growPath(P,pts,w0,birth,grow,R){const a=new Float32Array(pts.flat());let len=0;for(let i=3;i<a.length;i+=3)len+=Math.hypot(a[i]-a[i-3],a[i+1]-a[i-2],a[i+2]-a[i-1]);
 const o={kind:'root',role:'root',parent:-1,pts:a,len,w0,birth,grow,region:'roots',latent:null,rel:0};o.id=P.organs.length;o.thr=R();o.ph=R()*TAU;o.useed=hash('u',P.G.seed,o.id);o.fx=0;o.fz=0;o.rvec=[1,0,0];P.organs.push(o);(P.regions.roots=P.regions.roots||[]).push(o.id);
 let md=0;for(let i=1;i<a.length;i+=3)md=Math.max(md,-a[i]);P._md=Math.max(P._md||0,md);return o}

/* ===================================================================== digital matter
   Each organ owns a fixed set of units (stride 8: p1,p2,fragility,r,k,offset,halfwidth,hair).
   Units are stable across time, so loss = specific units missing, traces = specific units changed. */
const ST=8;
function lamHW(s,wide,full){const a=Math.log(.5)/Math.log(clamp(wide,.15,.85));return .5*Math.pow(Math.max(0,Math.sin(PI*Math.pow(s,a))),full)}
/* R15m (Hadar 2026-12-28 18:02: more extreme, e.g. square petals, still organic): optional geometric outlines for a
   lamina (o.shape) and a pixel grid for its points (o.pix = cells along the length). Absent = the botanical outline. [DES] */
function shapeHW(o,s){const k=o.shape;if(k==='square')return s<.07?s/.07*.5:.5;if(k==='triangle')return .5*Math.min(1,s*1.02);if(k==='diamond')return .5*(1-Math.abs(2*s-1));
 if(k==='stepped'){const v=Math.max(0,Math.sin(PI*Math.pow(s,.8)));return .5*Math.max(.2,Math.ceil(v*5)/5)*(s>.02?1:0)}return lamHW(s,o.wide,o.full)}
function genUnits(P,dens){P._dens=dens;
 for(const o of P.organs){const R=rng(o.useed);const U=[],UV=[],UL=[];const fr=(a,b)=>clamp(.58*vnoise(a*3.1,b*1.7,o.useed&0xffff)+.42*Math.max(Math.pow(Math.abs(b),1.5),a*a*a)*1.05);
  if(o.kind==='lamina'){const n=Math.round(clamp(o.L*o.W*.55*dens,12,1800*Math.max(1,dens)));const lamHW=o.shape?((s)=>shapeHW(o,s)):self.lamHW;const PX=o.pix|0,snap=PX?(a,m)=>Math.round(a*m)/m:null;
   const smp=(arr,cnt,layer)=>{let c=0,guard=0;while(c<cnt&&guard++<cnt*8){let s=R(),u=R()*2-1;if(PX){s=snap(s,PX);u=snap(u,Math.max(2,Math.round(PX*o.W/Math.max(1,o.L))))}const hw=lamHW(s,o.wide,o.full);if(R()*.5>hw)continue;arr.push(s,u,fr(s,u),R(),R(),layer?(R()<.5?-1:1)*(.5+R()*1.2):0,hw,0);c++}};
   smp(U,n,0);smp(UL,Math.round(n*.8),1);
   const ostep=1/Math.max(10,o.L*.9*dens);for(let s=.03;s<.995;s+=ostep)for(const sg of[-1,1]){const hw=lamHW(s,o.wide,o.full);if(hw>.01)U.push(s,sg*.97,fr(s,sg),R()*.85,R()*.5+.5,0,hw,0)}
   const step=1/Math.max(8,o.L*.7*dens);for(let s=0;s<.97;s+=step)UV.push(s,0,fr(s,0),R(),R(),0,lamHW(s,o.wide,o.full),0);
   if(o.role==='leaf'||o.role==='sepal'){const nv=Math.round(4+o.L/12);for(let j=0;j<nv;j++){const s0=(j+.5)/nv*.85;for(const sg of[-1,1])for(let q=0;q<1;q+=step*2.5){const s=s0+q*.2,u=sg*q*.95;UV.push(s,u,fr(s,u),R(),R(),0,lamHW(s,o.wide,o.full),0)}}}
   else{const nv=Math.round(4+o.W/3);for(let j=0;j<nv;j++){const ue=lerp(-.92,.92,j/(nv-1));for(let s=.04;s<.98;s+=step)UV.push(s,ue*Math.pow(s,.3),fr(s,ue),R(),R(),0,lamHW(s,o.wide,o.full),0)}}
   for(let s=.02;s<.99;s+=step*1.5)for(const sg of[-1,1])UV.push(s,sg*.98,fr(s,sg),R(),R(),0,lamHW(s,o.wide,o.full),0)}
  else if(o.kind==='axis'){const n=Math.round(o.len*(o.w0+.6)*1.5*dens);for(let i=0;i<n;i++){const t=R();U.push(t,R()*TAU,fr(t,R()*.6),R(),R(),0,0,0)}for(let i=0;i<n*.6;i++){const t=R();UL.push(t,R()*TAU,fr(t,.3),R(),R(),.6+R()*.9,0,0)}
   for(let f=0;f<5;f++){const th=f/5*TAU;for(let t=0;t<1;t+=1/(o.len*.8*dens))UV.push(t,th,fr(t,.2),R(),R(),0,0,0)}}
  else if(o.kind==='filament'){const n=Math.round(o.L*2*dens)+6;for(let i=0;i<n;i++){const t=R();U.push(t,R()*TAU,fr(t,.5),R(),R(),0,0,0)}for(let i=0;i<10;i++)U.push(1.05,R()*TAU,fr(1,1),R(),R(),0,Math.sqrt(R()),0);UV.push(...U);for(let i=0;i<n*.5;i++)UL.push(R(),R()*TAU,fr(.5,.5),R(),R(),1,0,0)}
  else if(o.kind==='disc'){const n=Math.round(o.R*o.R*3*dens)+12;for(let i=0;i<n;i++){const q=Math.sqrt(R());U.push(q,R()*TAU,fr(q,q),R(),R(),0,0,0)}for(let i=0;i<n*.6;i++){const q=Math.sqrt(R());UL.push(q,R()*TAU,fr(q,q),R(),R(),1,0,0)}for(let i=0;i<n;i++){const q=Math.sqrt((i+.5)/n);UV.push(q,i*2.39996,fr(q,q),R(),R(),0,0,0)}}
  else if(o.kind==='florets'){const n=Math.round(o.n*clamp(dens,.4,1.5));for(let i=0;i<n;i++){const q=Math.sqrt((i+.5)/n);U.push(q,i*2.39996,fr(q,q),R(),R(),0,0,0)}for(let i=0;i<n*.7;i++){const q=Math.sqrt(R());UL.push(q,R()*TAU,fr(q,q),R(),R(),1,0,0)}UV.push(...U)}
  else if(o.kind==='root'){const n=Math.round(o.len*(o.w0+.5)*1.3*dens);const tex=P.voice?P.voice.meanTexture:.3;for(let i=0;i<n;i++){const t=R();U.push(t,R()*TAU,fr(t,.3+R()*.4),R(),R(),0,0,R()<tex*.35?1.5+R()*4:0)}for(let i=0;i<n*.6;i++)UL.push(R(),R()*TAU,fr(.5,.5),R(),R(),1,0,0);for(let t=0;t<1;t+=1/(o.len*.9*dens))UV.push(t,0,fr(t,.3),R(),R(),0,0,0);
   const a=o.pts,np=a.length/3,frm=new Float32Array(np*6);for(let i=0;i<np;i++){const j=Math.min(np-1,i+1),k=Math.max(0,j-1);const d=norm([a[j*3]-a[k*3],a[j*3+1]-a[k*3+1],a[j*3+2]-a[k*3+2]]),b1=perp(d),b2=cross(d,b1);frm.set([...b1,...b2],i*6)}o.frm=frm}
  o.U=new Float32Array(U);o.UV=new Float32Array(UV);o.UL=new Float32Array(UL)}}

