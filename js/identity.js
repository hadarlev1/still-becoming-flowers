'use strict';
/* ===================================================================== voice → identity: three approaches (v2, [DES])
   separate · the voice writes only the roots; the flower type comes from a separate generator (archetype + seed).
   roots    · the voice writes the roots; the finished root system then shapes the shoot (a second, botanical step).
   voice    · the voice is a broader generative identity: its features choose the region of morphology space and colour.
   Every link is recorded in G.why so the lab can show which measurement moved which parameter. */
const nDR=m=>clamp((m.depthRatio-.9)/1.1),nAS=m=>clamp(m.asym/.2),nWV=m=>clamp((m.wav-.04)/.05);
const ROOT_TO_FORM=[['depth ÷ spread','height',(m)=>lerp(170,310,nDR(m))],['depth ÷ spread','stem width',(m)=>lerp(2.8,1.7,nDR(m))],
 ['branching','flowers / inflorescence',(m)=>m.branching],['asymmetry','zygomorphy',(m)=>clamp(nAS(m)*.9)],['asymmetry','lean',(m)=>lerp(0,.45,nAS(m))],
 ['primary roots','merosity',(m)=>clamp(m.prim-1,4,8)],['waviness','stem curvature',(m)=>lerp(.05,.9,nWV(m))],['fine roots','petal fullness',(m)=>lerp(.45,.95,clamp(m.fine))]];
const ROOT_PROTOS={solitary:[.8,.3,.2],capitulum:[.6,.45,.2],raceme:[.9,.7,.4],umbel:[.1,.6,.2],cyme:[.25,.9,.6],pendant:[.4,.4,.9]};
function rootArchetype(m){const x=[nDR(m),m.branching,nAS(m)];return Object.entries(ROOT_PROTOS).map(([k,p])=>[k,Math.hypot(x[0]-p[0],x[1]-p[1],x[2]-p[2])]).sort((a,b)=>a[1]-b[1])}
function rootMetrics(P){const R=P.organs.filter(o=>o.kind==='root'&&o.latent==null);let depth=1,spread=1,cx=0,cz=0,n=0,wav=0,prim=0,fine=0;
 for(const o of R){const a=o.pts;for(let i=0;i<a.length;i+=3){depth=Math.max(depth,-a[i+1]);spread=Math.max(spread,Math.hypot(a[i],a[i+2]));cx+=a[i];cz+=a[i+2];n++}
  if(Math.hypot(a[0],a[2])<3)prim++;if(o.w0<.6)fine++;const L=a.length/3;if(L>3){let turn=0;for(let i=3;i<a.length-3;i+=3){const d1=norm([a[i]-a[i-3],a[i+1]-a[i-2],a[i+2]-a[i-1]]),d2=norm([a[i+3]-a[i],a[i+4]-a[i+1],a[i+5]-a[i+2]]);turn+=Math.acos(clamp(dot(d1,d2),-1,1))}wav+=turn/L}}
 return{depthRatio:depth/spread,branching:clamp(Math.log2(1+(R.length-prim)/Math.max(1,prim))/5),asym:Math.hypot(cx/n,cz/n)/spread,prim,wav:wav/Math.max(1,R.length),fine:fine/Math.max(1,R.length),n:R.length}}
const VOICE_PROTOS={solitary:{onsets:3,pitchRange:40,cent:1100},raceme:{onsets:9,pitchRange:70,cent:1900},umbel:{onsets:7,pitchRange:30,cent:1500},cyme:{onsets:6,pitchRange:120,cent:1600},pendant:{onsets:4,pitchRange:100,cent:900},capitulum:{onsets:5,pitchRange:55,cent:2300}};
function voiceArchetype(v){const sc=Object.entries(VOICE_PROTOS).map(([k,p])=>[k,Math.hypot((v.onsets-p.onsets)/4,(v.pitchRange-p.pitchRange)/50,(v.meanCentroidHz-p.cent)/600)]).sort((a,b)=>a[1]-b[1]);return sc}
function applyIdentity(G,mode,v,P0){G.why=[];G.coupling=mode;const W=(src,val,param,out)=>G.why.push([src,typeof val==='number'?+val.toFixed(2):val,param,typeof out==='number'?+out.toFixed(2):out]);
 if(mode==='roots'&&P0){const m=rootMetrics(P0);G.rootMetrics=m;
  for(const[src,param,fn]of ROOT_TO_FORM){const val=src==='depth ÷ spread'?m.depthRatio:src==='branching'?m.branching:src==='asymmetry'?m.asym:src==='primary roots'?m.prim:src==='waviness'?m.wav:m.fine;const o=fn(m);
   if(param==='height')G.height=o;else if(param==='stem width')G.stemW=o;else if(param==='zygomorphy')G.zyg=o;else if(param==='lean')G.lean=o;else if(param==='merosity'){if(G.infl!=='capitulum')G.merosity=Math.round(o)}else if(param==='stem curvature')G.curve=o;else if(param==='petal fullness')G.petalFull=o;
   else if(param==='flowers / inflorescence'){if(G.nFlowers>1)G.nFlowers=Math.max(3,Math.round(G.nFlowers*lerp(.6,1.5,o)));G.branchDepth=o>.55?3:2}
   W('roots · '+src,val,param,param==='flowers / inflorescence'?(G.nFlowers+' flowers'):o)}}
 if(mode==='voice'){W('onsets · pitch range · brightness',`${v.onsets} · ${v.pitchRange} Hz · ${v.meanCentroidHz} Hz`,'archetype region',G.name);
  G.flowerSize*=lerp(.8,1.2,v.meanAmplitude);W('mean amplitude',v.meanAmplitude,'flower size',G.flowerSize);
  G.height=lerp(.8,1.2,clamp((v.duration-.4)/2))*G.height;W('duration (s)',v.duration,'height',G.height);
  G.petalLW*=lerp(.85,1.3,clamp((v.meanCentroidHz-700)/2000));W('spectral brightness (Hz)',v.meanCentroidHz,'petal length / width',G.petalLW);
  G.petalFull=lerp(.45,.95,1-v.meanTexture);W('texture (spectral flatness)',v.meanTexture,'petal fullness',G.petalFull);
  G.curve=clamp(v.pitchRange/180);W('pitch range (Hz)',v.pitchRange,'stem curvature',G.curve);
  if(G.infl!=='capitulum'){G.merosity=clamp(3+v.phrases+Math.floor(v.onsets/4),4,8);W('phrases + onsets',v.phrases+' + '+v.onsets,'merosity',G.merosity)}
  const pq=clamp(Math.log2(Math.max(60,v.meanPitchHz||150)/60)/2.8);let hue;
  if(paletteChoice()==='botanical'){/* R6-13: the pitch picks a place along the botanical pigment families, not the whole wheel */const fam=pickPigment(pq*.999);const C=botanicalColours(rng(hash('bcol-v',v.sig||0)),G.col.root,fam);C.petal[1]=lerp(fam.s[0],fam.s[1],clamp((v.meanCentroidHz-600)/2200));delete C.pigment;G.col=C;hue=C.petal[0]}
  else{hue=(pq*300+200)%360;G.col.petal[0]=hue;G.col.tip[0]=(hue+lerp(-25,25,v.meanTexture))%360;G.col.center[0]=(hue+180)%360;G.col.petal[1]=lerp(25,60,clamp((v.meanCentroidHz-600)/2200))}
  W('median pitch (Hz)',v.meanPitchHz,'petal hue (°, arbitrary scale)',hue);W('spectral brightness (Hz)',v.meanCentroidHz,'petal saturation',G.col.petal[1]);
  G.rgb={};for(const k in G.col)G.rgb[k]=hsl(G.col[k])}
 G.temper=temperament(G);return G}
/* combined (round 5, R5-03): the root system chooses a NEIGHBOURHOOD among all structural families, the seed chooses within it.
   Rule [DES]: architectural correspondence, the plant above mirrors the plant below in three measurable traits:
   deep ÷ wide ↔ tall ÷ wide, root branching ↔ shoot branching, one-sided roots ↔ one-sided (leaning, zygomorphic) shoot.
   Shoot traits are measured from each family's own default plant and rank-normalised across families, so every one of
   the families can be reached. No botanical claim (real root and shoot forms are only loosely related) and no reading
   of the person; narrative content does not choose the family, it drives development. */
let SHOOT_TRAITS=null;
function shootTraits(){if(SHOOT_TRAITS)return SHOOT_TRAITS;const v=simVoice(7),raw={};
 for(const k of ARCH_ALL){const G=makeGenotype(k,7,v,false);const P=build(G,v,null);let h=1,w=1,cx=0,cz=0,n=0,ax=0;
  P.organs.forEach((o,i)=>{if(o.kind==='root'||o.latent!=null)return;const a=P.anchors[i];h=Math.max(h,a[1]);w=Math.max(w,Math.hypot(a[0],a[2]));cx+=a[0];cz+=a[2];n++;if(o.kind==='axis')ax++});
  raw[k]=[Math.log(h/w),Math.log(1+ax),Math.hypot(cx/n,cz/n)/w+.5*(G.zyg||0)+.5*(G.lean||0)]}
 const ks=Object.keys(raw),out={};for(const k of ks)out[k]=[0,0,0];
 for(let j=0;j<3;j++){const ord=[...ks].sort((a,b)=>raw[a][j]-raw[b][j]);ord.forEach((k,r)=>out[k][j]=r/(ord.length-1))}
 return SHOOT_TRAITS=out}
// root traits on ranges measured over 40 synthesised test voices (R5-03), separately for v4 and v3 roots; to be re-measured on real voices
const ROOT_RANGES={v4:{dr:[1.2,3.5],n:[28,120],as:[.15,.45]},v3:{dr:[1,2.9],n:[3,26],as:[.04,.32]}};
function rootTraits(m,v4){const g=ROOT_RANGES[v4?'v4':'v3'],L=(x,[a,b])=>clamp(Math.log(Math.max(x,1e-6)/a)/Math.log(b/a));return[L(m.depthRatio,g.dr),L(m.n,g.n),clamp((m.asym-g.as[0])/(g.as[1]-g.as[0]))]}
function combinedArchetype(m,v4){const x=rootTraits(m,v4),T=shootTraits();
 return Object.entries(T).map(([k,p])=>[k,Math.hypot(x[0]-p[0],x[1]-p[1],x[2]-p[2])]).sort((a,b)=>a[1]-b[1])}
const COMBINED_K=3,COMBINED_W=[.5,.3,.2];
function makeIdentity(arch,seed,v,mode,imported){
 if(mode==='combined'){const G0=makeGenotype(arch,seed,v,false);const P0=build(G0,v,imported,true);const m=rootMetrics(P0);const v4=!!(imported&&imported.v4),rt=rootTraits(m,v4);const sc=combinedArchetype(m,v4).slice(0,COMBINED_K);
  const R=rng(hash('combined',seed));let u=R(),i=0;while(i<sc.length-1&&(u-=COMBINED_W[i])>0)i++;const ra=sc[i][0];
  const G=makeGenotype(ra,seed,v,false);G.coupling='combined';applyIdentity(G,'roots',v,P0);G.coupling='combined';
  G.why.unshift(['roots · depth ÷ spread, branching, one-sidedness',rt.map(x=>x.toFixed(2)).join(' · '),'nearest families',sc.map(x=>ARCH[x[0]].name).join(' / ')],['seed',seed,'family within the neighbourhood',G.name]);
  G.neighbourhood=sc.map(x=>x[0]);return{G,P:null}}
 if(mode==='voice'){const sc=voiceArchetype(v);arch=sc[0][0];seed=(v.sig%99991)|0}
 let G=makeGenotype(arch,seed,v,false);if(mode==='separate'||!mode){G.why=[];G.coupling='separate';return{G,P:null}}
 if(mode==='voice'){applyIdentity(G,'voice',v,null);return{G,P:null}}
 const P0=build(G,v,imported,true);const m=rootMetrics(P0);const ra=rootArchetype(m)[0][0];
 G=makeGenotype(ra,seed,v,false);G.coupling='roots';applyIdentity(G,'roots',v,P0);G.why.unshift(['roots · depth, branching, asymmetry',`${nDR(m).toFixed(2)} · ${m.branching.toFixed(2)} · ${nAS(m).toFixed(2)}`,'archetype region',G.name]);return{G,P:null}}

/* A simulated recording with contours, so the whole voice pipeline can be tried where no microphone is available. */
function simRecording(seed){const v=simVoice(seed);const R=rng(hash('simrec',seed));const K=64;const segs=[];let u=.02;const n=v.phrases;
 for(let i=0;i<n;i++){const len=(1-.04*(n+1))/n*lerp(.6,1.3,R());segs.push([u,Math.min(.98,u+len)]);u+=len+lerp(.02,.08,R())}const sc=segs[segs.length-1][1];for(const g of segs){g[0]/=sc;g[1]/=sc}
 const env=[],pitch=[],cent=[];let pz=v.meanPitchHz;for(let k=0;k<K;k++){const x=k/(K-1),g=segs.find(g=>x>=g[0]&&x<=g[1]);const ph=g?(x-g[0])/(g[1]-g[0]+1e-6):0;
  env.push(g?Math.sin(PI*ph)**.6*lerp(.5,1,R()):.03);pz+=(R()-.5)*v.pitchRange*.25;pz=clamp(pz,v.meanPitchHz-v.pitchRange/2,v.meanPitchHz+v.pitchRange/2);pitch.push(g?pz:0);cent.push(v.meanCentroidHz*lerp(.8,1.2,R()))}
 const ons=[];for(let i=0;i<v.onsets-n;i++)ons.push(segs[i%n][0]+(segs[i%n][1]-segs[i%n][0])*R());
 return Object.assign(v,{source:'simulated recording',contour:{env,pitch,cent,segs,onsets:ons}})}
