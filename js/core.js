'use strict';
/* =====================================================================
   STILL BECOMING · FLOWER LAB v1  (internal experimentation tool)
   v1 (2026-12-12): response model v1 (significance → magnitude + spatial extent from a focal organ),
   drying as its own behaviour, more dormant bud groups, root retreat, adaptive time-lapse tempo,
   experience timeline, active-experience readout, before/during/after, live "add a life change".
   v0 response model kept for comparison (Mapping tab → model).
   Layers (proposal from Phase 01, 05 §2):
     voice features → roots          (input A, simulated or imported)
     genotype (identity)             makeGenotype()
     anatomy builder (grammar)       build()        organs incl. latent buds
     digital matter (units)          genUnits()     stable per-organ units
     human experiences → mapping     resolve()      → committed effects (path dependent)
     evaluate(t)                     evalStates()   pure: same function for "now" and time-lapse
     renderer                        drawPlant()    4 material directions
   Every mapping here is a [DES] hypothesis. Nothing is a decision.
   ===================================================================== */
const TAU=Math.PI*2,PI=Math.PI,RAD=PI/180;
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,sm=t=>{t=clamp(t);return t*t*(3-2*t)};
function rng(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function hash(...xs){let h=2166136261;for(const x of xs){const s=String(x);for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619)}return h>>>0}
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const vadd=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]};
const perp=d=>norm(cross(d,Math.abs(d[1])<0.92?[0,1,0]:[1,0,0]));
function rotv(v,k,a){const c=Math.cos(a),s=Math.sin(a),kv=cross(k,v),kd=dot(k,v);return[v[0]*c+kv[0]*s+k[0]*kd*(1-c),v[1]*c+kv[1]*s+k[1]*kd*(1-c),v[2]*c+kv[2]*s+k[2]*kd*(1-c)]}
function vnoise(x,y,seed){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi;const h=(i,j)=>{let n=Math.imul(i,374761393)+Math.imul(j,668265263)+Math.imul(seed,982451653)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};const u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);return lerp(lerp(h(xi,yi),h(xi+1,yi),u),lerp(h(xi,yi+1),h(xi+1,yi+1),u),v)}
function hsl([h,s,l]){s/=100;l/=100;const k=n=>(n+h/30)%12,a=s*Math.min(l,1-l),f=n=>l-a*Math.max(-1,Math.min(k(n)-3,Math.min(9-k(n),1)));return[f(0)*255,f(8)*255,f(4)*255]}
const mix3=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
const PAPER=[198,182,150],TRACE=[236,232,222];

