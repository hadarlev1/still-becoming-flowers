'use strict';
/* ===================================================================== CONTINUOUS LIFECYCLE (v5, experimental · Research L–P)
   A layer on top of evalStates(): it does not change the flower anywhere else in the lab. It is used only by
   10 Lifecycle lab until the experiments have been reviewed (brief: integrate only after testing).

   Four interacting layers (Research O §2):
   1 · identity      the flower's genotype (unchanged) + a LIFE GENOTYPE: developmental tempo, longevity, renewal capacity,
                     leaf lifespan, bloom cycle, petal fate (wilt or abscise), stiffening rate, drought sensitivity, fine-root lifespan
   2 · development   age-driven, with or without events: juvenile leaf form (heteroblasty), stem stiffening, leaf turnover,
                     repeated blooming with petal senescence, fine-root turnover, coarse-root thickening, late-life decline of renewal
   3 · events        here: water deficit pulses (the best-understood plant stress with clear reversible and irreversible parts)
   4 · aftermath     state that integrates the past: turgor (fast, reversible), hydraulic damage (irreversible past a threshold),
                     priming (repeated stress lowers later response, fades), legacy (slower recovery after damage)
   Separation of science and design: the processes are [SCI]; their speeds, thresholds and visual magnitudes are [DES]. */

/* R7-05 (2026-12-21): botanical cycles were counted in participant years, so a 50-year life wilted and regrew every few seconds of playback.
   cycles:false (default) = the flower opens and stays open; leaf/petal turnover, fine-root turnover and late decline run only when a lab turns them on.
   Wilting comes only from a told event (transform.js) and its aftermath. */
const LIFE={layers:{dev:true,ev:true,mem:true,cycles:false},cache:new Map()};
function lifeGenes(P){const R=rng(hash('life',P.G.seed,P.G.arch));
 return{tempo:+lerp(.75,1.3,R()).toFixed(2),longevity:Math.round(lerp(48,78,R())),renewal:+lerp(.35,1,R()).toFixed(2),leafLife:+lerp(4,11,R()).toFixed(1),bloomCycle:+lerp(6,11,R()).toFixed(1),
  petalFate:R()<.5?'wilt':'abscise',stiffen:+lerp(.6,1.5,R()).toFixed(2),drought:+lerp(.7,1.3,R()).toFixed(2),fineRootLife:+lerp(2,5,R()).toFixed(1)}}
const STAGES=[['juvenile',0],['adult',1],['mature',2],['late',3]];
function lifeStage(L,t){const j=10/L.tempo,m=L.longevity*.55;return t<j?'juvenile':t<m?'adult':t<L.longevity?'mature':'late'}

/* ---------------------------------------------------------------- water memory: integrate the past once per scenario */
// scen: {pulses:[{t0,dur,level}], label}. Returns sampled series used by the state layer and by the charts.
function deficitAt(sc,t){let d=0;for(const p of sc.pulses||[]){const r=Math.min(.15,p.dur/3);if(t<p.t0||t>p.t0+p.dur+r)continue;const a=t<p.t0+r?(t-p.t0)/r:t>p.t0+p.dur?1-(t-p.t0-p.dur)/r:1;d=Math.max(d,p.level*sm(clamp(a)))}return d}
function waterSeries(L,sc,T){const key=JSON.stringify([L,sc.pulses,T]);if(LIFE.cache.has(key))return LIFE.cache.get(key);
 const dt=.02,N=Math.ceil(T/dt)+1,S={dt,N,def:new Float32Array(N),tl:new Float32Array(N),hd:new Float32Array(N),pr:new Float32Array(N),dose:new Float32Array(N)};
 let tl=0,hd=0,pr=0,dose=0,inP=false,peak=0;
 for(let i=0;i<N;i++){const t=i*dt,d=deficitAt(sc,t),late=clamp((t-L.longevity*.7)/20),juv=clamp(1-t/(10/L.tempo));
  const sens=L.drought*(1-.5*pr);                                     // priming: earlier stress lowers the response [SCI: Bruce 2007; magnitude DES]
  const target=clamp(d*sens*1.3),tau=target>tl?.12:.18*(1+3*hd)*(1+.8*late)*(1-.45*juv);// recovery slows after damage and in late life (hysteresis)
  tl+=(target-tl)*Math.min(1,dt/tau);
  if(tl>.6)hd=Math.min(1,hd+(tl-.6)*dt*.3*(1+1.5*late)*(1-.6*juv));// past the threshold, damage is not repaired [SCI: Brodribb & Cochard 2009]
  if(d>.15)dose+=(d-.15)*dt;
  if(d>.2){inP=true;peak=Math.max(peak,d)}else if(inP){inP=false;pr=Math.min(1,pr+.35*peak);peak=0}
  pr*=Math.exp(-dt/8);                                               // priming fades over years
  S.def[i]=d;S.tl[i]=tl;S.hd[i]=hd;S.pr[i]=pr;S.dose[i]=dose}
 LIFE.cache.set(key,S);if(LIFE.cache.size>60)LIFE.cache.delete(LIFE.cache.keys().next().value);return S}
function wsAt(S,k,t){const i=clamp(Math.round(t/S.dt),0,S.N-1);return S[k][i]}
function recentDose(S,t,span){const i=clamp(Math.round(t/S.dt),0,S.N-1),j=clamp(Math.round((t-span)/S.dt),0,S.N-1);return S.dose[i]-S.dose[j]}

/* ---------------------------------------------------------------- the lifecycle layer */
const ROLE_SENS={petal:1,ray:1,leaf:.75,sepal:.5,stamen:.6,center:.4,root:.3,stem:.3};
function lifeStates(P,res,t,opt){opt=opt||{};const S=evalStates(P,res,t,null),L=opt.genes||lifeGenes(P),Ly=Object.assign({},LIFE.layers,opt.layers||{}),O=P.organs;
 for(const s of S){s.curl=0;s.fade=0;s.yellow=0;s.necro=0;s.thick=0;s.abs=0;s._gone=0}
 const CY=!!Ly.cycles,late=CY?clamp((t-L.longevity)/22):0,juvEnd=10/L.tempo;
 const rw=w=>O.filter(o=>o.kind==='root').map(o=>o.w0).sort((a,b)=>a-b);const rws=P._rw||(P._rw=rw());const fineW=rws.length?rws[Math.floor(rws.length*.55)]:0;
 if(Ly.dev)for(const o of O){const s=S[o.id];if(s.g<=0)continue;const b=birthOf(o,res),a=t-b-(o.grow||0);const role=o.role;
  const renewOK=k=>(hash('renew',o.id,k)%1000)/1000<(.8+.2*L.renewal)*Math.pow(.97,k)*(1-late*(1.2-L.renewal));// renewal mostly succeeds while adult; fails more often after longevity
  if(role==='leaf'){if(b<juvEnd)s.contract+=.35*(1-b/juvEnd);                              // heteroblasty: juvenile leaves keep their form [SCI: Poethig 2013]
   if(CY&&a>0){const Ll=L.leafLife*(.7+.6*(o.ph/TAU)),cyc=Ll+1,k=Math.floor(a/cyc),ph=a-k*cyc;
    if(k>0&&!renewOK(k)){s.g=0;s._gone=1;continue}                                                  // renewal failed: the node stays bare
    if(ph>Ll-1.2&&ph<=Ll)s.yellow+=sm((ph-(Ll-1.2))/1.2);                                   // senescence: chlorophyll breakdown, yellowing [SCI: Thomas 2013]
    else if(ph>Ll&&ph<=Ll+.3){s.yellow+=1;s.abs=Math.max(s.abs,sm((ph-Ll)/.3))}            // abscission
    else if(ph>Ll+.3){s.g=Math.min(s.g,sm((ph-Ll-.3)/.7))}}}                                 // a new leaf at the same node
  else if(role==='petal'||role==='ray'||o.kind==='filament'){if(CY&&a>0){const B=L.bloomCycle,k=Math.floor(a/B),ph=a-k*B;
    if(k>0&&!renewOK(k+7)){s.g=0;s._gone=1;continue}
    if(k>0&&ph<B*.1){s.g=Math.min(s.g,sm(ph/(B*.1)));s.open=Math.min(s.open,sm(ph/(B*.1)))}  // the next flush opens
    const sen=clamp((ph-B*.72)/(B*.2));
    if(L.petalFate==='wilt'){s.fade+=sen;s.curl+=sen*1.1;s.droop+=sen*.45;if(ph>B*.94)s.abs=Math.max(s.abs,sm((ph-B*.94)/(B*.06)))}// wilting-type senescence
    else{s.fade+=sen*.25;if(ph>B*.86)s.abs=Math.max(s.abs,sm((ph-B*.86)/(B*.08)))}}}             // abscission-type: petals fall while still turgid [SCI: van Doorn 2001]
  else if(o.kind==='axis'){const stiff=clamp(Math.max(0,t-b)*L.stiffen/30);s.droop*=1-.5*stiff;s._stiff=stiff;s.thick+=.35*stiff;s.droop+=.3*late*(o.parent<0?1:.5)}
  else if(o.kind==='root'){if(CY&&o.w0<=fineW){const Lr=L.fineRootLife*(.6+.8*(o.ph/TAU)),cyc=Lr+.6,aa=Math.max(0,t-b-o.grow),k=Math.floor(aa/cyc),ph=aa-k*cyc;
    if(aa>0&&ph>Lr)s.g=Math.min(s.g,1-sm((ph-Lr)/.3)+(ph>Lr+.3?sm((ph-Lr-.3)/.3):0))}         // fine-root turnover [SCI: McCormack 2015]
   else s.thick+=.8*clamp((t-b)/45)}                                                            // coarse roots persist and thicken
  if(late>0&&o.kind!=='root'){s.matter*=1-.28*late;if(role==='leaf')s.yellow+=.25*late}}
 if(Ly.ev&&opt.scen){const W=waterSeries(L,opt.scen,opt.T||Math.max(t,80)),tl=wsAt(W,'tl',t),hd=Ly.mem?wsAt(W,'hd',t):0,rd=Ly.mem?clamp(recentDose(W,t,2)*.9):clamp(wsAt(W,'def',t));
  for(const o of O){const s=S[o.id];if(s.g<=0)continue;let k=ROLE_SENS[o.role]??(o.kind==='axis'?.3:.5);if(o.kind==='axis')k*=1-.6*(s._stiff||0);
   s.droop+=tl*k*1.15+hd*.7*k;                                                                   // turgor loss: reversible; damage: residual posture
   if(o.kind==='lamina')s.curl+=rd*.9*k;                                                         // leaf rolling and petal in-curling under prolonged deficit
   s.dry+=hd*.55*k+tl*.12*k;s.necro+=hd*1.3*k;                                                   // necrosis from the tip and margin
   if(o.kind==='root')s.contract+=tl*.35;
   if(o.role==='leaf'||o.role==='petal'||o.role==='ray'){const ab=clamp((hd*1.1-o.thr)/.18);s.abs=Math.max(s.abs,ab)}}} // drought-induced abscission of the weakest organs
 for(const s of S){s.curl=clamp(s.curl,0,1.5);s.fade=clamp(s.fade);s.yellow=clamp(s.yellow);s.necro=clamp(s.necro);s.droop=clamp(s.droop,0,2);s.loss=clamp(s.loss)}
 return S}

/* ---------------------------------------------------------------- measures (for tests, sensitivity and inspection) */
function lifeMeasure(P,S){let n=0,lost=0;lost+=P.organs.filter(o=>S[o.id]._gone).length;// not-yet-grown organs are not 'lost'
 let _=0,droop=0,curl=0,fade=0,yel=0,nec=0,vis=0;for(const o of P.organs){const s=S[o.id];if(o.kind==='root'||s.g<=0)continue;n++;droop+=s.droop;curl+=s.curl;fade+=s.fade;yel+=s.yellow;nec+=s.necro;
  if((o.role==='leaf'||o.role==='petal'||o.role==='ray'||o.role==='sepal')&&(s.abs>.5||s.loss>o.thr+.15))lost++;else vis++}
 n=Math.max(1,n);return{droop:droop/n,curl:curl/n,fade:fade/n,yellow:yel/n,necro:nec/n,lost,visible:vis}}
