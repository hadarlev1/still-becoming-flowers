'use strict';
/* ===================================================================== app state */
const cv=document.getElementById('c'),ctx=cv.getContext('2d');let rs;
const app={arch:'solitary',seed:11,couple:false,coupling:'separate',recordings:[],recIdx:null,genesis:false,personName:null,voice:null,imported:null,mode:'single',dens:SINGLE.dens,us:1.1,cell:2.2,bg:'dark',rscale:1,
 profile:0,events:[],age:34,t:34,playing:false,tab:'guide',view:'single',cmp:'B',cmpPhase:'peak',sel:0,
 D:{on:true,region:'all',open:0,droop:0,loss:0,dry:0,dorm:0,contract:0,frag:0,matter:0,trace:0,redirect:0},
 speed:1,adaptive:true,live:null,pending:null,mapping:JSON.parse(JSON.stringify(DEFAULT_MAPPING)),cam:{yaw:.55,pitch:.1,zoom:1,panx:0,pany:0},autorot:false,exposure:false,atlasParam:'loss',atlasRegion:'all'};
let P=null,res=null,cmpCache=null,atlasDirty=true,expoDirty=true,tau=0,lastFps=0;
const BG={dark:[11,11,12],paper:[236,233,226]};
function loadPerson(pp){app.profile=-1;app.personName=pp.name+' ('+pp.shape+')';app.personVoice=pp.voice;app.recIdx=null;app.genesis=false;app.coupling='separate';app.arch=pp.arch;app.seed=pp.seed;app.age=pp.age;app.t=pp.age;app.events=pp.events.map(e=>Object.assign({},e));app.sel=0;app.imported=null;rebuild()}
function canvasClick(e){if(app.view==='field'){const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)*app.rscale,y=(e.clientY-r.top)*app.rscale,cam=fieldCamObj();let best=-1,bd=40*app.rscale;
  FIELD.plants.forEach((fp,i)=>{if(FIELD.year-fp.birth<=0||fp.hidden)return;for(const h of[.2,.6,1]){const p=projF(cam,fp.x,fp.y+fp.P.height*h,fp.z);if(!p)continue;const d=Math.hypot(p[0]-x,p[1]-y);if(d<bd){bd=d;best=i}}});if(app.tab==='f_exhibit'&&typeof exClick==='function'){exClick(best);return}if(best>=0){FIELD.sel=best;FIELD.dirty=true;if(app.tab==='field')renderPanel()}return}
 if(app.view!=='compare'||!app._rects)return;const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)*app.rscale,y=(e.clientY-r.top)*app.rscale;const i=app._rects.findIndex(q=>x>=q.x&&x<q.x+q.w&&y>=q.y&&y<q.y+q.h);if(i<0)return;
 const L=cmpPanels();const c=L[i];if(!c)return;if(c.pp){loadPerson(c.pp);setTab('history');syncTime()}}
function loadProfile(i){const pr=PROFILES[i];app.profile=i;app.personName=null;app.personVoice=null;app.recIdx=null;app.genesis=false;app.arch=pr.arch;app.seed=pr.seed;app.age=pr.age;app.t=pr.age;app.events=pr.events();app.sel=0;app.imported=null;rebuild()}
/* A newly recorded person: no experiences yet, age 14 (identity has formed). */
function loadRecording(i){app.recIdx=i;app.personVoice=null;app.profile=-1;app.personName=app.recordings[i].name;app.events=[];app.sel=0;app.age=14;app.t=14;app.imported=null;rebuild()}
function rebuild(){
 if(app.recIdx!=null&&app.recordings[app.recIdx])app.voice=app.recordings[app.recIdx].v;else if(app.personVoice)app.voice=app.personVoice;
 else{app.voice=app.imported?Object.assign({},app.imported.parameters||{},{source:'imported',sig:hash(JSON.stringify(app.imported.parameters||{}))}):simVoice(app.seed);
  if(app.imported&&!app.voice.phrases){Object.assign(app.voice,simVoice(app.seed),{source:'imported (geometry)'})}}
 const{G}=makeIdentity(app.arch,app.seed,app.voice,app.coupling,app.imported); P=build(G,app.voice,app.imported);genUnits(P,app.dens);reresolve()}
function reresolve(){res=resolve(P,app.events,app.mapping);cmpCache=null;atlasDirty=true;expoDirty=true;playLen=null;if(app.tab==='history')renderPanel()}
function resize(){const r=cv.getBoundingClientRect();cv.width=Math.max(200,Math.round(r.width*app.rscale));cv.height=Math.max(200,Math.round(r.height*app.rscale));rs=new Raster(ctx);atlasDirty=expoDirty=true}
addEventListener('resize',resize);

/* ===================================================================== views */
const viewOpt=(extra)=>Object.assign({mode:app.mode,us:app.us,dens:1,tau,glyphs:[],objYaw:app.objYaw||0},extra||{});
function present(glyphs){rs.put();if(glyphs&&glyphs.length){ctx.textAlign='center';ctx.textBaseline='middle';for(let i=0;i<glyphs.length;i+=9){const sz=glyphs[i+2];ctx.font=`${Math.round(sz*1.15)}px ui-monospace,Menlo,monospace`;ctx.fillStyle=`rgba(${glyphs[i+3]|0},${glyphs[i+4]|0},${glyphs[i+5]|0},${glyphs[i+6]})`;const ch=glyphs[i+8]?'○':GLY[glyphs[i+7]];ctx.fillText(ch,glyphs[i],glyphs[i+1])}}}
function drawSingle(){rs.clip=[0,0,rs.w,rs.h];rs.clear(BG[app.bg]);const S=evalStates(P,res,app.t,app.D);const cam=makeCam({x:0,y:0,w:rs.w,h:rs.h},P,app.cam);
 const o=viewOpt();if(app.mode==='grid')rs.gridBegin(app.cell*cam.scale);let n=drawPlant(P,S,cam,rs,o);if(app.mode==='grid')rs.gridFlush();
 // ground line
 const gy=cam.oy-(0-cam.cy)*cam.scale*cam.cp;rs.rect(0,Math.round(gy),rs.w,1,...(app.bg==='dark'?[60,60,64]:[190,186,178]),.6);
 present(o.glyphs);return{n,cam,S}}
function drawExposure(){rs.clip=[0,0,rs.w,rs.h];rs.clear(BG[app.bg]);const cam=makeCam({x:0,y:0,w:rs.w,h:rs.h},P,app.cam);const N=28;let n=0;const o=viewOpt({alpha:.13});if(app.mode==='grid')rs.gridBegin(app.cell*cam.scale);
 for(let i=1;i<=N;i++){const t=app.t*i/N;n+=drawPlant(P,evalStates(P,res,t,app.D),cam,rs,Object.assign(o,{alpha:i===N?.9:.13}))}if(app.mode==='grid')rs.gridFlush();present(o.glyphs);expoDirty=false;return n}
function panelRects(n,cols){const rows=Math.ceil(n/cols),w=rs.w/cols,h=rs.h/rows;return Array.from({length:n},(_,i)=>({x:(i%cols)*w,y:Math.floor(i/cols)*h,w,h}))}
function mkVoicePlant(v,mode,label){const{G}=makeIdentity(app.arch,app.seed,v,mode,null);const Pp=build(G,v,null);genUnits(Pp,.6);return{P:Pp,res:resolve(Pp,[],app.mapping),age:14,t:14,label}}
function mkPlant(arch,seed,events,age,label,dens){const v=simVoice(seed);const G=makeGenotype(arch,seed,v,false);const Pp=build(G,v,null);genUnits(Pp,dens??.6);return{P:Pp,res:resolve(Pp,events,app.mapping),age,label}}
function cmpPanels(){if(cmpCache)return cmpCache;let L=[];const cur=app.events[app.sel]||app.events[0];
 if(app.cmp==='A')L=PROFILES.map(pr=>mkPlant(pr.arch,pr.seed,pr.events(),pr.age,pr.name));
 else if(app.cmp==='B'){if(!cur)return cmpCache=[];L=ARCH_KEYS.map(k=>{const e=Object.assign({},cur,{recurrence:0});const c=mkPlant(k,app.seed,[e],Math.max(app.age,e.onset+12),ARCH[k].name);const ef=c.res.effects[0];
   const tp={before:e.onset-.2,peak:e.onset+(ef?ef.attack:.5)+Math.min(ef?ef.hold:1,1.5),later:e.onset+Math.min(e.continuity==='ongoing'?6:e.duration,40)+8}[app.cmpPhase];c.t=Math.max(0,tp);c.sub=(c.res.log[0]?c.res.log[0].region+' · '+c.res.effects.map(x=>x.b).join(', '):'');return c})}
 else if(app.cmp==='C'){const base=[...PROFILES.map(pr=>({ev:pr.events(),age:pr.age,label:'history of '+pr.name.split(' (')[0]})),{ev:[],age:app.age,label:'no experiences'}];
  L=base.map(b=>{const c=mkPlant(app.arch,app.seed,b.ev,b.age,b.label);c.t=b.age;return c})}
 else if(app.cmp==='D'){const evs=[...app.events].sort((a,b)=>a.onset-b.onset);const slots=evs.map(e=>e.onset);const R=rng(hash('shuf',app.seed));
  const perm=[evs.map((e,i)=>i),evs.map((e,i)=>evs.length-1-i),evs.map((e,i)=>i).sort(()=>R()-.5)];const names=['original order','reversed order','shuffled order'];
  L=perm.map((pm,k)=>{const E=pm.map((src,i)=>Object.assign({},evs[src],{onset:slots[i],perspectiveAt:evs[src].perspectiveAt!=null?slots[i]+(evs[src].perspectiveAt-evs[src].onset):null}));const c=mkPlant(app.arch,app.seed,E,app.age,names[k]+': '+pm.map(i=>evs[i].label).join(' → '));c.t=app.age;return c})}
 else if(app.cmp==='E'){const pt=cur&&phaseTimes(cur);if(!pt)return cmpCache=[];L=[['before',pt.before],['during',pt.during],[pt.ongoing?'still ongoing':'after',pt.after],['now',app.age]].map(([lab,t])=>({P,res,age:app.age,t,label:`${cur.label} · ${lab}`}))}
 else if(app.cmp==='G'){L=pop().map(pp=>popPlant(pp))}
 /* R15j (brief §5): the same flower and the same history in four flower languages, botanical to speculative (sb-range.js) */
 else if(app.cmp==='R'&&window.SB&&SB.range){L=SB.range.LEVELS.map(lv=>{const{G}=makeIdentity(app.arch,app.seed,app.voice,app.coupling,app.imported);const gn=SB.range.geno(G,app.events,lv.id);const Pp=build(G,app.voice,app.imported);stretchDevelopment(Pp,app.age);SB.range.apply(Pp,app.events,app.age,lv.id,{genoNotes:gn});genUnits(Pp,.7);
  const inv=Pp.range.notes.filter(n=>n.kind==='invention').length;return{P:Pp,res:resolve(Pp,app.events,app.mapping),age:app.age,t:app.age,label:lv.id+' · '+lv.name,sub:lv.id?inv+' artistic inventions, each from a moment':'botanical grammar only'}})}
 else if(app.cmp==='V'){L=app.recordings.slice(-6).map(r=>{const c=mkVoicePlant(r.v,app.coupling,r.name);c.sub=r.v.source+' · '+r.v.duration+' s · '+r.v.phrases+' segments';return c})}
 else if(app.cmp==='W'){const v=app.voice;L=[['separate','voice → roots only'],['roots','roots → flower form'],['voice','voice → whole identity']].map(([m,l])=>{const c=mkVoicePlant(v,m,l);c.sub=c.P.G.name;return c})}
 else if(app.cmp==='F'){for(let i=0;i<14;i++){const s=hash('field',app.seed,i)%100000,age=18+(s%60);const c=mkPlant(i<6?ARCH_KEYS[i]:'hybrid',s,randomHistory(s,age),age,'',.4);c.t=age;L.push(c)}}
 return cmpCache=L}
function drawCompare(){rs.clear(BG[app.bg]);const L=cmpPanels();if(!L.length)return 0;const cols=app.cmp==='F'?7:app.cmp==='G'?8:L.length>4?3:L.length;const R=panelRects(L.length,cols);let n=0;const o=viewOpt({dens:1});
 L.forEach((c,i)=>{const r=R[i];rs.clip=[Math.round(r.x),Math.round(r.y),Math.round(r.x+r.w),Math.round(r.y+r.h)];const t=['B','E','V','W'].includes(app.cmp)?c.t:Math.min(c.age,app.cmp==='F'?c.t:app.t*(c.age/app.age));
  const cam=makeCam({x:r.x,y:r.y+14,w:r.w,h:r.h-28},c.P,Object.assign({},app.cam,{zoom:1,panx:0,pany:0}));if(app.mode==='grid')rs.gridBegin(app.cell*cam.scale);n+=drawPlant(c.P,evalStates(c.P,c.res,t,null),cam,rs,o);if(app.mode==='grid')rs.gridFlush();c._t=t});
 rs.clip=[0,0,rs.w,rs.h];present(o.glyphs);ctx.font=`${11*app.rscale}px ui-monospace,Menlo,monospace`;ctx.textAlign='left';ctx.textBaseline='top';
 L.forEach((c,i)=>{const r=R[i];ctx.fillStyle=app.bg==='dark'?'#a9a59b':'#55524c';ctx.fillText(c.label||c.P.G.name,r.x+8,r.y+6);ctx.fillStyle=app.bg==='dark'?'#6f6c66':'#8a867e';ctx.save();ctx.beginPath();ctx.rect(r.x,r.y,r.w-4,r.h);ctx.clip();ctx.fillText(app.cmp==='G'?`${conditionOf(c.P,c.res,c._t)}`:`${c.P.G.name} · age ${c._t.toFixed(1)}${c.sub?' · '+c.sub:''}`,r.x+8,r.y+r.h-16);ctx.restore()});app._rects=R;return n}
function drawAtlas(){rs.clear(BG[app.bg]);const vals={matter:[-.6,-.3,0,.45,.9],redirect:[0,.35,.7,1.05,1.4],open:[-.8,-.4,0,.2,.4]}[app.atlasParam]||[0,.25,.5,.75,1];
 const rows=ARCH_KEYS.length,cols=vals.length,w=rs.w/(cols+.6),h=rs.h/rows;let n=0;const o=viewOpt({dens:1,tau:0});const cells=[];
 ARCH_KEYS.forEach((k,ri)=>{const c=mkPlant(k,app.seed,[],30,'',.5);vals.forEach((v,ci)=>{const r={x:w*.6+ci*w,y:ri*h,w,h};rs.clip=[Math.round(r.x),Math.round(r.y),Math.round(r.x+r.w),Math.round(r.y+r.h)];
  const D=Object.assign({on:true,region:app.atlasRegion},Object.fromEntries(DKEYS.map(q=>[q,0])));D[app.atlasParam]=v;const cam=makeCam(r,c.P,Object.assign({},app.cam,{zoom:1,panx:0,pany:0}));if(app.mode==='grid')rs.gridBegin(app.cell*cam.scale);n+=drawPlant(c.P,evalStates(c.P,null,30,D),cam,rs,o);if(app.mode==='grid')rs.gridFlush()});cells.push(k)});
 rs.clip=[0,0,rs.w,rs.h];present(o.glyphs);ctx.font=`${11*app.rscale}px ui-monospace,Menlo,monospace`;ctx.fillStyle=app.bg==='dark'?'#a9a59b':'#55524c';ctx.textBaseline='middle';ctx.textAlign='left';
 cells.forEach((k,ri)=>ctx.fillText(ARCH[k].name,6,ri*h+h/2));ctx.textAlign='center';vals.forEach((v,ci)=>ctx.fillText(`${app.atlasParam} ${v>=0?'+':''}${v}`,w*.6+ci*w+w/2,10));atlasDirty=false;return n}

/* ===================================================================== time-lapse clock + inspection
   The time-lapse is evalStates(t) on the actual resolved history; only the CLOCK changes. With adaptive tempo the
   playback slows while an effect is in its onset or easing window (each such window lasts at least attackSec /
   releaseSec of playback) and moves faster through quiet years. Scrubbing and all labels stay in years, so the same
   history always replays the same way. */
const TEMPO={maxSeconds:20,lifeSeconds:24,attackSec:1.6,releaseSec:1.1,anticSec:.7,quiet:.6,maxSPY:40};let playLen=null;
function phaseOf(e,t){const a=t-e.t0;if(a<-e.anticT)return null;if(a<0)return e.antic>0?'anticipation':null;if(a<e.attack)return'onset';if(a<e.attack+e.hold)return e.hold>1e8?'ongoing':'holding';if(a<e.attack+e.hold+e.release)return'easing';return'after'}
function secPerYearRaw(t){const base=TEMPO.lifeSeconds/Math.max(1,app.age);if(!app.adaptive)return base;let s=base*TEMPO.quiet;
 for(const e of res.effects){if(e.mag<.06)continue;const a=t-e.t0;
  if(e.antic>0&&a<0&&a>-e.anticT)s=Math.max(s,TEMPO.anticSec/e.anticT);
  else if(a>=0&&a<e.attack)s=Math.max(s,TEMPO.attackSec/e.attack);
  else if(e.hold<1e8&&!e.irrev&&a>=e.attack+e.hold&&a<e.attack+e.hold+e.release)s=Math.max(s,TEMPO.releaseSec/e.release)}
 return Math.min(TEMPO.maxSPY,s)}
/* Hadar 2026-12-19: a whole life plays in 15 s at most. The adaptive shape (slower at transformations) is kept and
   scaled down as a whole; the cache key follows the life being timed (withSubject swaps res and age). */
let rawLenK=null,rawLenV=0;
function rawSeconds(){if(rawLenK&&rawLenK[0]===res&&rawLenK[1]===app.age&&rawLenK[2]===app.adaptive)return rawLenV;let s=0;const N=1500;for(let i=0;i<N;i++){const t=(i+.5)/N*app.age;s+=secPerYearRaw(t)*app.age/N}rawLenK=[res,app.age,app.adaptive];return rawLenV=s}
function secPerYear(t){return secPerYearRaw(t)*Math.min(1,TEMPO.maxSeconds/Math.max(1e-6,rawSeconds()))}
function playSeconds(){if(playLen!=null)return playLen;let s=0;const N=1500;for(let i=0;i<N;i++){const t=(i+.5)/N*app.age;s+=secPerYear(t)*app.age/N}return playLen=s}
/* Which experiences are shaping the flower at time t, grouped per occurrence, with their live values. */
function activeAt(t){const m=new Map();for(const e of res.effects){const ph=phaseOf(e,t);if(!ph)continue;const key=e.ev+'#'+e.rep;let x=m.get(key);
  if(!x){x={label:e.label+(e.rep?' ×'+(e.rep+1):''),ev:e.ev,region:e.region,phase:ph,items:[],sig:e.sig};m.set(key,x)}
  if(e.b==='newGrowth'){if(t>=e.t0+e.attack*.5)x.items.push('new growth ('+((e.groups||[]).join(', ')||'buds')+')')}
  else{const v=env(e,t)*e.mag;if(v>.015)x.items.push(`${e.b} ${v.toFixed(2)}${ph==='after'&&e.irrev?' (irreversible)':''}`)}}
 return[...m.values()].filter(x=>x.items.length).sort((a,b)=>(a.phase==='after')-(b.phase==='after'))}
function phaseTimes(e){const fs=res.effects.filter(x=>x.ev===e.id&&x.rep===0);if(!fs.length)return null;const f=fs[0],atk=Math.max(...fs.map(x=>x.attack));
 const before=Math.max(0,f.t0-Math.max(.3,...fs.map(x=>x.antic>0?x.anticT:0))-.2),during=f.t0+atk+Math.min(f.hold,2)*.5;
 const endH=f.hold>1e8?null:f.t0+atk+f.hold+Math.max(...fs.map(x=>x.release));
 return{before:Math.min(before,app.age),during:Math.min(during,app.age),after:endH==null?app.age:Math.min(app.age,endH+1),ongoing:endH==null}}
/* Experience timeline: one lane per experience. Faint = anticipation, bright = onset, mid = holding / ongoing,
   fading = easing, thin line = what lasts afterwards, light tick = dormant buds released. */
const tl=document.getElementById('tl'),tctx=tl.getContext('2d');const TLP={l:40,r:12};
function drawTL(){const w=tl.clientWidth,h=tl.clientHeight,dpr=devicePixelRatio||1;if(tl.width!==Math.round(w*dpr)||tl.height!==Math.round(h*dpr)){tl.width=Math.round(w*dpr);tl.height=Math.round(h*dpr)}
 if(app.view==='field'){tctx.setTransform(dpr,0,0,dpr,0,0);tctx.fillStyle='#0e0e10';tctx.fillRect(0,0,w,h);const X=y=>TLP.l+(w-TLP.l-TLP.r)*clamp((y-20)/80);tctx.fillStyle='#232327';for(let y=20;y<=100;y+=10)tctx.fillRect(Math.round(X(y)),0,1,h);tctx.font='8px ui-monospace,Menlo,monospace';tctx.textBaseline='middle';const n=Math.max(1,FIELD.circs.length),lh=Math.max(3,Math.min(8,(h-6)/n));
  FIELD.circs.forEach((c,i)=>{const y=3+i*lh;tctx.fillStyle='rgba(233,217,176,.9)';tctx.textAlign='right';tctx.fillText(c.label,TLP.l-6,y+lh/2);const a=X(c.year),b=X(c.year+lerp(.05,3,c.pace)),e=X(c.ongoing?PRESENT:c.year+c.duration);tctx.fillStyle='rgba(233,217,176,.9)';tctx.fillRect(a,y,Math.max(2,b-a),lh-1);tctx.fillStyle='rgba(233,217,176,.4)';tctx.fillRect(b,y,Math.max(0,e-b),lh-1);if(!c.ongoing&&c.lasting>.05){tctx.fillStyle=`rgba(233,217,176,${.1+.3*c.lasting})`;tctx.fillRect(e,y+lh/2-.5,X(PRESENT)-e,1)}});
  tctx.fillStyle='#e9e6df';tctx.fillRect(Math.round(X(FIELD.year)),0,1.5,h);return}
 tctx.setTransform(dpr,0,0,dpr,0,0);tctx.fillStyle='#0e0e10';tctx.fillRect(0,0,w,h);const X=t=>TLP.l+(w-TLP.l-TLP.r)*clamp(t/app.age);
 tctx.fillStyle='#232327';for(let y=0;y<=app.age;y+=5)tctx.fillRect(Math.round(X(y)),0,1,h);tctx.font='8px ui-monospace,Menlo,monospace';tctx.textBaseline='middle';
 const evs=app.events,n=Math.max(1,evs.length),lh=Math.max(3,Math.min(8,(h-6)/n)),act=new Set(activeAt(app.t).filter(a=>a.phase!=='after').map(a=>a.ev));
 evs.forEach((e,i)=>{const y=3+i*lh,effs=res.effects.filter(x=>x.ev===e.id);const col=i===app.sel?'233,230,223':act.has(e.id)?'233,217,176':'150,146,138';
  tctx.fillStyle=`rgba(${col},.9)`;tctx.textAlign='right';tctx.fillText(e.label,TLP.l-6,y+lh/2);
  const reps=[...new Set(effs.map(x=>x.rep))];
  for(const rp of reps){const fs=effs.filter(x=>x.rep===rp),f=fs[0],atk=Math.max(...fs.map(x=>x.attack)),rel=Math.max(...fs.map(x=>x.release));
   const a=X(f.t0-(fs.some(x=>x.antic>0)?f.anticT:0)),b0=X(f.t0),b1=X(f.t0+atk),hE=f.hold>1e8?app.age:f.t0+atk+f.hold,b2=X(hE),b3=X(hE+rel),hh=lh-1;
   tctx.fillStyle=`rgba(${col},.16)`;tctx.fillRect(a,y,b0-a,hh);tctx.fillStyle=`rgba(${col},.95)`;tctx.fillRect(b0,y,Math.max(2,b1-b0),hh);
   tctx.fillStyle=`rgba(${col},.45)`;tctx.fillRect(b1,y,Math.max(0,b2-b1),hh);
   if(f.hold<1e8){const gr=tctx.createLinearGradient(b2,0,b3+.01,0);gr.addColorStop(0,`rgba(${col},.45)`);gr.addColorStop(1,`rgba(${col},.06)`);tctx.fillStyle=gr;tctx.fillRect(b2,y,Math.max(0,b3-b2),hh);
    const last=Math.max(...fs.map(x=>x.irrev?1:x.persist*Math.min(1,x.mag*2)));if(last>.05&&b3<X(app.age)){tctx.fillStyle=`rgba(${col},${.1+.35*last})`;tctx.fillRect(b3,y+hh/2-.5,X(app.age)-b3,1)}}
   if(fs.some(x=>x.b==='newGrowth'&&x.groups&&x.groups.length)){tctx.fillStyle='#e9d9b0';tctx.fillRect(Math.round(X(f.t0+f.attack*.5))-1,y-1,3,lh+1)}}});
 const px=Math.round(X(app.t));tctx.fillStyle=app.live?'#e9d9b0':'#e9e6df';tctx.fillRect(px,0,1.5,h)}
let tlDrag=false;
function tlPick(e,select){const r=tl.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;if(app.view==='field'){FIELD.year=20+clamp((x-TLP.l)/(r.width-TLP.l-TLP.r))*80;app.playing=false;FIELD.dirty=true;syncTime();return}app.t=clamp((x-TLP.l)/(r.width-TLP.l-TLP.r))*app.age;app.playing=false;app.live=null;document.getElementById('play').textContent='▶ play';
 if(select){const n=Math.max(1,app.events.length),lh=Math.max(3,Math.min(8,(r.height-6)/n)),i=Math.floor((y-3)/lh);if(i>=0&&i<app.events.length&&i!==app.sel){app.sel=i;cmpCache=null;if(app.tab==='history'||app.tab==='compare')renderPanel()}}syncTime();expoDirty=true}
tl.addEventListener('pointerdown',e=>{tlDrag=true;tl.setPointerCapture(e.pointerId);tlPick(e,true)});tl.addEventListener('pointermove',e=>{if(tlDrag)tlPick(e,false)});tl.addEventListener('pointerup',()=>tlDrag=false);

