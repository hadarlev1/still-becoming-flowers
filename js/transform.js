'use strict';
/* ===================================================================== human experience → mapping → effects
   Experience record (simulated; nothing here asks what happened):
     domain, onset(age), duration(y), pace(0 sudden..1 gradual), intensity, quality, control, predictability,
     complexity, recurrence(+interval), continuity(ended|ongoing), lasting, perspectiveAt(age|null) */
const DOMAINS=['body','close relationships','family','work / study','place / home','inner life','wider world'];
const QUALS=['difficult','positive','mixed','neutral','unclear'];
const BEH=['droop','dry','shed','dormancy','contract','fragment','redirect','densify','open','newGrowth'];
const DEFAULT_MAPPING={
 _note:'Provisional [DES] mapping. Edit and Apply: the flower is rebuilt only from genotype + history, so mapping changes never need new drawings. Every family mixes additive and subtractive behaviours on purpose (D06).',
 model:'v2',
 response:{_note:'v1 only. significance = intensity × (0.7 + 0.3·lasting) × (0.7 + 0.3·min(1, duration/4)); ongoing counts as full duration. It sets BOTH how strong (magnitude) and how far (extent, a fraction of plant height+root depth around a focal organ in the mapped region). Other regions are reached only in proportion to significance × outside.',
  magnitude:[.3,1.1],magnitudeCurve:.85,extent:[.12,1.1],extentCurve:1.3,core:.45,outside:1.1,coherenceNoise:.7,secondaryFloor:.45},
 families:{
  difficult:{droop:1,dry:.7,shed:.8,dormancy:.8,contract:.7,fragment:.6,redirect:.5,densify:.6,open:.1,newGrowth:.25},
  positive:{open:1,newGrowth:.8,densify:.6,redirect:.5,fragment:.3,droop:.15,dry:.1,shed:.25,contract:.15,dormancy:.1},
  mixed:{droop:.6,dry:.4,open:.6,newGrowth:.5,shed:.5,densify:.7,fragment:.5,redirect:.6,contract:.4,dormancy:.4},
  neutral:{redirect:.8,densify:.8,contract:.3,open:.3,newGrowth:.4,fragment:.3,droop:.2,dry:.2,shed:.2,dormancy:.3},
  unclear:{fragment:.9,densify:.6,redirect:.5,dormancy:.4,droop:.3,dry:.3,open:.3,newGrowth:.3,shed:.3,contract:.3}},
 behaviours:{droop:{gain:.9,persist:.35},dry:{gain:.9,persist:.75},shed:{gain:.85,persist:1,irreversible:true},dormancy:{gain:.9,persist:.3},contract:{gain:.8,persist:.5},fragment:{gain:.9,persist:.5},redirect:{gain:.8,persist:1},densify:{gain:.7,persist:.6},open:{gain:.8,persist:.4},newGrowth:{gain:1,persist:1}},
 attackYears:[.7,2.8],   // R12 §6: was .03: a sudden change appeared in one frame of the reveal; now it still arrives quickly but grows in
releaseYears:[.6,5],anticipationYears:1.5,traceGain:.35,temperamentWeight:1,spill:.6,
 lateConsequence:{_note:'v2 only. The permanent change a significant experience leaves after the acute response eases, with a weight per candidate; temperament and the region state choose among them. [DES] proposal, not a psychological claim.',
  difficult:[['redirect',1.5],['shed',.8],['densify',.6]],mixed:[['redirect',1],['newGrowth',.8],['densify',.7]],unclear:[['redirect',1],['densify',.8],['shed',.5]],
  neutral:[['redirect',1],['densify',.8]],positive:[['newGrowth',1.2],['open',.9],['densify',.7]]},
 behavioursPerExperience:'1 + round(2 × complexity)',
 domainToRegion:'per-flower',
 globalDomainMap:{'body':'stem','close relationships':'crown','family':'roots','work / study':'blooms','place / home':'leaves','inner life':'crown','wider world':'leaves'}};
const AVAIL={roots:{droop:0,open:0,shed:0,dry:.4,contract:.8,redirect:0},stem:{open:0,shed:.3,contract:.6,dormancy:.6,fragment:.55},leaves:{open:.2,redirect:.3},crown:{redirect:.7},blooms:{redirect:.7}};
function domainMap(P,M){const regs=['crown','blooms','leaves','stem','roots'].filter(r=>(P.regions[r]||[]).some(id=>P.organs[id].latent==null));
 if(M.domainToRegion==='global'){const o={};for(const d of DOMAINS){const r=M.globalDomainMap[d];o[d]=regs.includes(r)?r:regs[0]}return o}
 const R=rng(hash('dom',P.G.seed,P.G.arch));const sh=[...regs].sort(()=>R()-.5);const o={};DOMAINS.forEach((d,i)=>o[d]=sh[i%sh.length]);return o}
function birthOf(o,res){if(o.latent==null)return o.birth;const b=res&&res.latentBirth[o.latent];return b==null?Infinity:b+o.rel}
/* v2 reinterpretation: when the person says they see the experience differently now (perspectiveAt), what is still
   held in posture (droop, contract, dormancy, dry) eases to 45 % over 1.5 years; losses and redirected growth stay.
   The trace also turns from hollow to filled (render.js). [DES] */
function rereadK(e,t){return e.easeAt!=null&&t>e.easeAt?lerp(1,.45,sm((t-e.easeAt)/1.5)):1}
function env(e,t){return env0(e,t)*rereadK(e,t)}
/* R10 §7 (experimental): SB_TEX.ease shapes when each change happens inside its onset (from the movement texture the camera observed);
   1 = the usual smooth curve, below 1 the change comes earlier, above 1 later. Start and end values never change. */
function env0(e,t){if(t<e.t0-e.anticT)return 0;if(t<e.t0)return e.antic*sm((t-(e.t0-e.anticT))/e.anticT);const a=t-e.t0;if(a<e.attack)return lerp(e.antic,1,sm(Math.pow(a/e.attack,(window.SB_TEX&&SB_TEX.ease)||1)));const h=a-e.attack;if(h<e.hold||e.irrev)return 1;const r=h-e.hold;return r<e.release?lerp(1,e.persist,sm(r/e.release)):e.persist}
const APPLY={droop:(s,v)=>{s.droop+=v*1.2},dry:(s,v)=>{s.dry+=v;s.matter-=v*.15;s.open-=v*.15},shed:(s,v)=>{s.loss+=v;s.dry+=v*.5},dormancy:(s,v)=>{s.dorm+=v;s.open-=v*.7;s.matter-=v*.35},contract:(s,v)=>{s.contract+=v;s.open-=v*.4},fragment:(s,v)=>{s.frag+=v},redirect:(s,v)=>{s.redirect+=v},densify:(s,v)=>{s.matter+=v*.9},open:(s,v)=>{s.open+=v*.55;s.reflex+=v*.6},newGrowth:()=>{},
 /* 2026-12-28 (Hadar: hard and good moments must change the whole flower, visibly, like a real flower): one whole-plant
    expression per significant experience, on top of the regional effects. v>0 good: colour more vivid, flowers open wide,
    stems lift. v<0 hard: colour muted and darker, flowers close, the plant bends. Never erases anything. [DES] */
 mood:(s,v)=>{if(v>0){s.vivid+=v;s.open+=v*.6;s.reflex+=v*.25;s.droop-=v*.7;s.matter+=v*.25}else{const a=-v;s.mute+=a;s.open-=a*.75;s.droop+=a*.8;s.dry+=a*.12;s.contract+=a*.25}}};
const DKEYS=['open','droop','loss','dry','dorm','contract','frag','matter','trace','redirect'];
function evalStates(P,res,t,D){
 const O=P.organs,S=new Array(O.length);
 for(const o of O){const b=birthOf(o,res),x=t<b?0:clamp((t-b)/o.grow),g=o.kind==='axis'?.3*x+.7*x*x*(3-2*x):x;/* 2026-12-28 (Hadar: the stem shot up, sharp and fast, not organic): stems grow like a real shoot, slowly at first, fastest in the middle, slowing as they reach their length */
  const op=(o.role==='petal'||o.role==='ray'||o.kind==='filament')?sm((t-b-o.grow*.45)/(o.grow*.7)):1;
  S[o.id]={g,open:op,vivid:0,mute:0,droop:0,contract:0,loss:0,dry:0,dorm:0,frag:0,matter:1,trace:0,reread:0,redirect:0,reflex:0}}
 if(res)for(const e of res.effects){if(t<e.t0-e.anticT)continue;const v=env(e,t),fn=APPLY[e.b];const tr=t>=e.t0?e.trace*sm((t-e.t0)/Math.max(.15,e.attack)):0;const rr=e.rereadAt!=null?clamp((t-e.rereadAt)/1.5):0;
  for(let i=0;i<e.tg.length;i+=2){const s=S[e.tg[i]],w=e.tg[i+1];if(v>0)fn(s,e.mag*v*w);if(tr>0){s.trace+=tr*w;if(rr>s.reread)s.reread=rr}}}
 if(D&&D.on){const ids=D.region==='all'?O.map(o=>o.id):(P.regions[D.region]||[]);for(const id of ids){const s=S[id];for(const k of DKEYS)if(D[k])s[k]+=D[k]}}
 /* R11: life events thin, bend, dry or pause a part; they never erase it (her session's trace stripped every leaf). */
 for(let si=0;si<S.length;si++){const s=S[si],lf=O[si];s.open=clamp(s.open,0,1.4);s.droop=clamp(s.droop,0,lf&&lf.role==='leaf'?.65:.95);s.loss=clamp(s.loss);s.dry=clamp(s.dry);s.dorm=clamp(s.dorm);s.frag=clamp(s.frag);s.loss=Math.min(s.loss,lf&&lf.kind!=="root"?.3:.6);s.matter=clamp(s.matter,.42,2);s.dorm=Math.min(s.dorm,.8);s.trace=clamp(s.trace);s.contract=clamp(s.contract);s.redirect=clamp(s.redirect,0,1.5);const v0=s.vivid,m0=s.mute;s.vivid=clamp(v0-m0*.5);s.mute=clamp(m0-v0*.5)}
 return S}
function regionSummary(P,S,ids){const a={loss:0,droop:0,dorm:0,open:0,matter:0,dry:0,n:0};for(const id of ids){const s=S[id];if(s.g<=0)continue;a.loss+=s.loss;a.droop+=s.droop;a.dorm+=s.dorm;a.open+=s.open;a.matter+=s.matter;a.dry+=s.dry;a.n++}if(a.n)for(const k of['loss','droop','dorm','open','matter','dry'])a[k]/=a.n;return a}
/* resolve(): commit every experience in chronological order. Each one reads the flower's state at its onset
   (path dependence) and writes effects. evalStates(t) then only sums committed effects: one pure function
   serves the present flower, the time-lapse and every comparison. */
/* R10 (brief 2026-12-22 §14): continuous development over the whole life. The plant's own build used to finish by
   about age 10-12, so for an adult the last two thirds of the reveal showed almost no growth. For a participant's
   flower, the build is stretched so that it spans about 60 % of their life; the life layer (turnover, thickening,
   reblooming) carries the rest. Events stay at their real ages, so they meet the plant while it is still developing.
   Also records the life span, so late consequences arrive within it. [DES] */
function stretchDevelopment(P,A){if(!A||P._lifeAge)return P;P._lifeAge=A;const O=P.organs.filter(o=>o.latent==null);if(!O.length)return P;
 const ends=O.map(o=>o.birth+o.grow).sort((a,b)=>a-b),Tb=ends[Math.floor(ends.length*.9)]||10;const S=clamp(A*.6/Math.max(1,Tb),1,4);
 if(S>1.02)for(const o of P.organs){o.birth*=S;o.grow*=S}P._stretch=S;return P}
function resolve(P,events,M){return M.model==='v0'?resolveV0(P,events,M):resolveV1(P,events,M)}
/* v0 response model, kept unchanged for comparison (see research/phase-02-system/01_history-response-review.md). */
function resolveV0(P,events,M){
 const res={effects:[],latentBirth:{},log:[],dmap:domainMap(P,M),model:'v0'};const used=new Set();const B=M.behaviours;
 const occ=[];for(const e of events){const n=1+(e.recurrence|0);for(let r=0;r<n;r++)occ.push({e,r,t0:e.onset+r*(e.interval||3)})}
 occ.sort((a,b)=>a.t0-b.t0);
 for(const{e,r,t0}of occ){
  const region=res.dmap[e.domain],ids=(P.regions[region]||[]).filter(id=>P.organs[id].latent==null||birthOf(P.organs[id],res)<=t0);
  const S=evalStates(P,res,t0,null),sum=regionSummary(P,S,ids);const R=rng(hash('ev',P.G.seed,e.id,r,e.onset));
  const latentFree=P.groups.filter(g=>!used.has(g.id)&&g.regions.includes(region));
  const susc={shed:Math.pow(1-sum.loss,1.2),droop:1-.5*clamp(sum.droop),open:(1-sum.dorm)*(1.25-.5*clamp(sum.open)),dormancy:1-.5*sum.dorm,densify:1-.4*clamp(sum.matter-1),newGrowth:latentFree.length?1:.04};
  const fam=M.families[e.quality]||M.families.neutral,av=AVAIL[region]||{};
  let cand=BEH.map(b=>({b,w:(fam[b]||0)*Math.pow(P.G.temper[b]||1,M.temperamentWeight)*(av[b]??1)*(susc[b]??1)})).filter(c=>c.w>.001);
  const k=Math.min(cand.length,1+Math.round(2*e.complexity)),picked=[];
  for(let i=0;i<k;i++){const tot=cand.reduce((a,c)=>a+c.w,0);let x=R()*tot,j=0;while(j<cand.length-1&&(x-=cand[j].w)>0)j++;picked.push(cand[j]);cand.splice(j,1)}
  const attack=lerp(M.attackYears[0],M.attackYears[1],Math.pow(e.pace,1.3))*(r>0?.6:1);
  const hold=e.continuity==='ongoing'?1e9:Math.max(.05,e.duration);
  const release=lerp(M.releaseYears[0],M.releaseYears[1],1-.5*e.control-.5*e.lasting)*(sum.dorm>.3?1.5:1);
  const lines=[];
  picked.forEach((c,j)=>{let b=c.b;const bh=B[b]||{gain:.8,persist:.5};let mag=e.intensity*bh.gain*(susc[b]??1)*(j===0?1:.6)*(r>0?.8:1);
   const posture=['droop','contract','dormancy','open'].includes(b);
   let persist=bh.persist>=1?1:clamp(e.lasting*bh.persist*2);if(V2&&j===0&&sig>=.45&&persist<1)persist=Math.max(persist,clamp(.3+.5*e.lasting));
   const eff={b,t0,attack,hold,release,persist,irrev:!!bh.irreversible,mag,antic:posture?e.predictability*.35:0,anticT:Math.max(.1,M.anticipationYears*e.predictability),trace:e.intensity*M.traceGain*(.6+.4*e.complexity)/k,rereadAt:e.perspectiveAt??null,ev:e.id,label:e.label,rep:r,region};
   const tg=[];
   if(b==='newGrowth'){const nG=Math.min(latentFree.length,1+Math.round(mag*1.5));const chosen=latentFree.slice(0,nG);for(const g of chosen){used.add(g.id);res.latentBirth[g.id]=t0+attack*.5}
    lines.push(`newGrowth: ${chosen.length} dormant bud group${chosen.length===1?'':'s'} released`);for(const id of ids)tg.push(id,.15)}
   else{for(const id of ids)tg.push(id,lerp(R(),1,e.control)*(.85+R()*.3));
    lines.push(`${b} ${mag.toFixed(2)} · persist ${eff.persist.toFixed(2)}${eff.irrev?' · irreversible':''}${eff.antic?' · anticipated':''}`)}
   const nsp=Math.round((1-e.control)*e.complexity*M.spill*10);if(nsp&&b!=='newGrowth'){const all=P.organs.filter(o=>o.latent==null&&o.region!==region);for(let q=0;q<nsp&&all.length;q++)tg.push(all[Math.floor(R()*all.length)].id,.25+R()*.35)}
   eff.tg=tg;res.effects.push(eff)});
  res.log.push({id:e.id,label:e.label,t0,r,region,quality:e.quality,state:sum,lines,trace:e.intensity*M.traceGain})}
 return res}

/* v1 response model.
   Why: in v0 every experience landed on ONE region (often roots or leaves), its magnitude was cut three times
   (intensity × 0.6 for secondary behaviours × a random per-organ weight averaging ~0.6), shedding/drying/new growth
   were rarely drawn from a 1–3 item lottery, and most effects decayed before "now". Measured numbers are in the review.
   v1: one SIGNIFICANCE value sets both magnitude and spatial extent. The experience enters at a focal organ of the
   mapped region and spreads through the plant's rest-pose space; small experiences stay local (part of one flower,
   one leaf), significant ones reach neighbouring regions and change the structure. Control changes coherence
   (scatter) without lowering the average. Behaviours are ranked, not drawn by lottery, and secondary behaviours keep
   a share proportional to their score. New growth is released from the dormant groups nearest the focal point,
   so it emerges from the flower's existing condition, next to whatever is already damaged. */
function significanceOf(e){const dur=e.continuity==='ongoing'?1:clamp(e.duration/4);return clamp(e.intensity*(.7+.3*e.lasting)*(.7+.3*dur))}
function extentLabel(sig){return sig<.3?'local':sig<.55?'regional':'structural'}
/* v2 (round 5, brief §4), two changes on top of v1, both switchable back to v1 in the Mapping tab:
   1 lasting consequence: the leading behaviour of a significant experience (significance ≥ .45) does not fade back
     to nothing; it keeps a share set by how lasting it was (persist ≥ .3 + .5·lasting). Recovery happens, but to a
     new state. Secondary behaviours still fade as in v1.
   2 whole-inflorescence posture: in flowers made of many small units (spikes, corymbs, catkins, tiers), bending,
     contracting and reorienting also act on the stalks that carry the units, so the change is visible at a distance
     instead of being spread over hundreds of tiny organs.
   3 delayed consequence: a significant experience also leaves one PERMANENT structural change that arrives after the
     acute response has eased (redirected growth, new growth, denser matter or lost parts), chosen by the experience's
     quality, the flower's temperament and the region's state. So two flowers that lived a difficult and a positive
     experience do not drift back to the same shape. Which one appears is a design proposal, not a psychological claim. [DES] */
function resolveV1(P,events,M){
 const V2=M.model==='v2';
 const res={effects:[],latentBirth:{},log:[],dmap:domainMap(P,M),model:V2?'v2':'v1'};const used=new Set();const B=M.behaviours,RP=M.response||DEFAULT_MAPPING.response;
 const A=P.anchors,H=P.height+P.rootDepth,dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
 const occ=[];for(const e of events){const n=1+(e.recurrence|0);for(let r=0;r<n;r++)occ.push({e,r,t0:e.onset+r*(e.interval||3)})}
 occ.sort((a,b)=>a.t0-b.t0);
 for(const{e,r,t0}of occ){
  let region=res.dmap[e.domain];const R=rng(hash('ev',P.G.seed,e.id,r,e.onset));
  const alive=P.organs.filter(o=>o.latent==null||birthOf(o,res)<=t0).map(o=>o.id);
  /* R11 §9: a change aimed at a part that has not grown yet at that age (a crown at 17 when the flower opens at 25) was
     lost (2026-12-23 trace: 0.2 % of the picture changed). It now lands on the part with the most living organs then. */
  let moved=null;const totR=P.organs.filter(o=>o.region===region).length,needR=Math.max(1,Math.min(8,Math.ceil(totR*.3)));if(alive.filter(id=>P.organs[id].region===region).length<needR){const cnt={};for(const id of alive){const g=P.organs[id].region;cnt[g]=(cnt[g]||0)+1}const best=Object.entries(cnt).filter(([g])=>g!=='roots'||Object.keys(cnt).length<2).sort((a,b)=>b[1]-a[1])[0];if(best&&best[0]!==region){moved=region;region=best[0]}}
  const S=evalStates(P,res,t0,null);
  const regIds=alive.filter(id=>P.organs[id].region===region);
  const pool=regIds.filter(id=>S[id].g>0&&S[id].loss<.85);const src=pool.length?pool:regIds.length?regIds:alive;
  const focal=src[Math.floor(R()*src.length)],fp=A[focal];
  const sig=significanceOf(e)*(r>0?.85:1);
  const radius=lerp(RP.extent[0],RP.extent[1],Math.pow(sig,RP.extentCurve))*H;
  const W=new Map();
  for(const id of alive){const o=P.organs[id];const x=dist(A[id],fp)/radius;let w=x<RP.core?1:1-sm((x-RP.core)/(1-RP.core));if(o.region!==region)w*=clamp(RP.outside*sig);if(w<.04)continue;
   w*=1+(R()*2-1)*(1-e.control)*RP.coherenceNoise;W.set(id,clamp(w,0,1.6))}
  const ids=[...W.keys()];const sum=regionSummary(P,S,ids.length?ids:regIds);
  const latentFree=P.groups.filter(g=>!used.has(g.id)&&g.n).map(g=>({g,d:dist(g.anchor,fp)})).filter(x=>x.d<radius*1.5+H*.08).sort((a,b)=>a.d-b.d);
  const susc={shed:Math.pow(1-sum.loss,1.2),droop:1-.5*clamp(sum.droop),open:(1-sum.dorm)*(1.25-.5*clamp(sum.open)),dormancy:1-.5*sum.dorm,densify:1-.4*clamp(sum.matter-1),dry:1-.6*clamp(sum.dry||0),newGrowth:latentFree.length?1:.02};
  /* R11 §9: how it was for them sets the direction. When they did not say, the family is 'neutral' (direction, density,
     new growth), not 'unclear' (fragmenting): an unknown is not a loss (in the trace, unsaid moments stripped every leaf). */
  const qk=e.src&&e.src.quality==='unknown'?'neutral':e.quality;
  const fam=M.families[qk]||M.families.neutral,av=AVAIL[region]||{};
  const cand=BEH.map(b=>({b,w:(fam[b]||0)*Math.pow(P.G.temper[b]||1,M.temperamentWeight)*(av[b]??1)*(susc[b]??1)*(.75+.5*R())})).filter(c=>c.w>.001).sort((a,b)=>b.w-a.w);
  const k=Math.min(cand.length,1+Math.round(2*e.complexity)),top=cand.length?cand[0].w:1;const picked=cand.slice(0,k).filter((c,j)=>j===0||c.w>top*.15);
  const attack=lerp(M.attackYears[0],M.attackYears[1],Math.pow(e.pace,1.3))*(r>0?.6:1);
  const hold=e.continuity==='ongoing'?1e9:Math.max(.05,e.duration);
  const release=lerp(M.releaseYears[0],M.releaseYears[1],1-.5*e.control-.5*e.lasting)*(sum.dorm>.3?1.5:1);
  const base=lerp(RP.magnitude[0],RP.magnitude[1],Math.pow(sig,RP.magnitudeCurve));
  const lines=[`significance ${sig.toFixed(2)} → ${extentLabel(sig)} · reach ${Math.round(radius)} of ${Math.round(H)} from a ${P.organs[focal].role} · ${ids.length} organs · regions ${[...new Set(ids.map(id=>P.organs[id].region))].join(', ')}`];
  if(V2&&sig>=.45){const LC=M.lateConsequence||DEFAULT_MAPPING.lateConsequence;const LATE=(LC[qk]||LC.neutral).filter(([b])=>!picked.some(c=>c.b===b)).map(([b,k])=>({b,w:k*Math.pow(P.G.temper[b]||1,M.temperamentWeight)*(av[b]??1)*(susc[b]??1)})).filter(c=>c.w>.05).sort((a,b)=>b.w-a.w);
   if(LATE.length)picked.push({b:LATE[0].b,w:top*Math.max(RP.secondaryFloor,.6*e.lasting+.2),late:true})}
  picked.forEach((c,j)=>{const b=c.b;let T0=c.late?t0+attack+Math.min(hold,8)+release*.6:t0;if(c.late&&P._lifeAge)T0=Math.min(T0,Math.max(t0+attack+.3,P._lifeAge-.6));const bh=B[b]||{gain:.8,persist:.5};const share=j===0||c.late?1:Math.max(RP.secondaryFloor,c.w/top);
   const mag=base*bh.gain*(susc[b]??1)*share*(r>0?.85:1);
   const posture=['droop','contract','dormancy','open','dry'].includes(b);
   const eff={b,t0:T0,attack,hold,release,persist:c.late?1:bh.persist>=1?1:clamp(e.lasting*bh.persist*2),late:!!c.late,irrev:!!bh.irreversible,mag,antic:posture?e.predictability*.35:0,anticT:Math.max(.1,M.anticipationYears*e.predictability),trace:e.intensity*M.traceGain*(.6+.4*e.complexity)/picked.length,rereadAt:e.perspectiveAt??null,ev:e.id,label:e.label,rep:r,region,sig};
   if(V2&&eff.rereadAt!=null&&['droop','contract','dormancy','dry'].includes(b))eff.easeAt=eff.rereadAt;
   if(V2&&j===0&&sig>=.45&&!eff.irrev&&eff.persist<1)eff.persist=Math.max(eff.persist,clamp(.3+.5*e.lasting));
   const tg=[];
   if(b==='newGrowth'){const nG=Math.min(latentFree.length,Math.max(1,Math.round(.5+mag*4.5)));const chosen=latentFree.slice(0,nG);for(const x of chosen){used.add(x.g.id);res.latentBirth[x.g.id]=T0+attack*.5}
    eff.groups=chosen.map(x=>x.g.kind);lines.push(`${c.late?'later, ':''}newGrowth ${mag.toFixed(2)}: ${chosen.length?chosen.map(x=>x.g.kind).join(', '):'no dormant bud left nearby'}`)}
   else{for(const id of ids){const ra=(AVAIL[P.organs[id].region]||{})[b]??1;if(ra>0)tg.push(id,W.get(id)*ra)}
    if(V2&&(b==='droop'||b==='contract'||b==='redirect')){const seen=new Set(ids),add=new Map();for(const id of ids){const o=P.organs[id];if(o.kind==='axis'||o.parent<0)continue;const pa=P.organs[o.parent];if(!pa||pa.kind!=='axis'||pa.role==='stem'||seen.has(pa.id))continue;add.set(pa.id,Math.max(add.get(pa.id)||0,W.get(id)*.8))}
     for(const[id,w]of add)tg.push(id,w);if(c.late&&b==='redirect'){const st=P.organs.find(o=>o.kind==='axis'&&o.role==='stem'&&o.parent<0&&o.latent==null);if(st)tg.push(st.id,.8+.4*e.lasting)}if(add.size)lines.push(`${b} also on ${add.size} stalks carrying small flowers (v2)`)}
    lines.push(`${c.late?`later (age ${T0.toFixed(1)}), `:''}${b} ${mag.toFixed(2)} · persist ${eff.persist.toFixed(2)}${eff.irrev?' · irreversible':''}${eff.antic?' · anticipated':''}`)}
   const nsp=Math.round((1-e.control)*e.complexity*M.spill*10);if(nsp&&b!=='newGrowth'){const others=alive.filter(id=>!W.has(id));for(let q=0;q<nsp&&others.length;q++)tg.push(others[Math.floor(R()*others.length)],(.25+R()*.35)*sig)}
   eff.tg=tg;res.effects.push(eff)});
  {const sg=qk==='difficult'?-1:qk==='positive'?1:qk==='mixed'?-.35:0;
   if(sg&&sig>=.15){const mm=(.5+.8*sig)*Math.abs(sg)*(sg>0?1.35:1),tg=[];for(const id of alive){const o=P.organs[id];tg.push(id,o.kind==='root'?.25:o.role==='petal'||o.role==='ray'||o.role==='center'||o.kind==='florets'?1.15:1)}
    const pers=sg>0?clamp(.5+.4*e.lasting):clamp(.45+.35*e.lasting);/* 2026-12-28 (Hadar: her flower did not change): a hard time leaves a clearer trace */
    res.effects.push({b:'mood',t0,attack:Math.max(.5,attack*.8),hold,release:release*1.2,persist:pers,late:false,irrev:false,mag:mm*Math.sign(sg),antic:0,anticT:.1,trace:0,rereadAt:null,ev:e.id,label:e.label,rep:r,region:'all',sig,tg});
    lines.push(`whole flower ${sg>0?'opens, lifts, colour more vivid':'closes, bends, colour muted'} ${mm.toFixed(2)} · keeps ${Math.round(pers*100)} % afterwards`)}}
  if(moved)lines.push(`aimed at ${moved}, not grown yet at ${t0.toFixed(1)}: placed on ${region}`);if(qk!==e.quality)lines.push('how it was not said: neutral family (direction, density, new growth)');
  res.log.push({id:e.id,label:e.label,t0,r,region,quality:e.quality,state:sum,lines,trace:e.intensity*M.traceGain,sig})}
 return res}

