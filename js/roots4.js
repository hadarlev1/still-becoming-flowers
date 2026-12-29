'use strict';
/* ===================================================================== ROOT LAB (v4)
   Research F (research/phase-02-system/08_research-F_voice-features-root-architecture.md).
   A short recording is a seed, not a clock:
     samples → voice features (normalised 0–1 against fixed ranges)  [COMP]
             → root genome (16 genes)  via a selectable mapping strategy and per-feature weights  [DES]
             → root architecture grown over a fixed formation time; the recording's time-course is read again as a
               score by every root (pulses, kinks, bends, branch placement)  [COMP + DES]
   Never used: loudness (as size), duration (as size), words, identity, gender, age, emotion (D05, brief v4 §08–10).
   This module generates ONLY roots. */

/* ---------------- features: list, groups, labels, fixed reference ranges */
const RF=[
 ['f0','pitch','pitch level (F0 median)','log scale 70–400 Hz'],['f0range','pitch','pitch range','0–14 semitones (p10–p90)'],['f0var','pitch','pitch movement','0–0.5 semitones per 10 ms frame (median of voiced runs)'],['f0slope','pitch','intonation slope','−8 … +8 semitones over the name'],
 ['F1','resonance','formant F1','300–750 Hz (LPC, median over the name)'],['F2','resonance','formant F2','800–1600 Hz (LPC, median over the name)'],['harm','resonance','harmonicity (clear ↔ breathy)','autocorrelation peak .90–1.0'],
 ['cent','timbre','spectral centroid','log 400–2500 Hz'],['bw','timbre','spectral bandwidth','300–2000 Hz'],['roll','timbre','roll-off (85 % of power)','log 300–2000 Hz'],['flat','timbre','spectral flatness','0–0.08'],
 ['mf1','timbre','MFCC c1','centred on typical speech, tanh-squashed'],['mf2','timbre','MFCC c2',''],['mf3','timbre','MFCC c3',''],['mf4','timbre','MFCC c4',''],['mf5','timbre','MFCC c5',''],['mf6','timbre','MFCC c6',''],['mf7','timbre','MFCC c7',''],['mf8','timbre','MFCC c8',''],
 ['flux','articulation','spectral flux','normalised spectra, 0.2–0.8'],['attack','articulation','attack sharpness','syllable rise 200 → 10 ms'],['decay','articulation','decay length','syllable fall 20 → 250 ms'],['dynr','articulation','dynamic range','3–30 dB (a level difference)'],['unv','articulation','unvoiced share','0–0.6 of active frames'],
 ['rate','rhythm','syllable rate','1–5 per second'],['pause','rhythm','pause ratio','0–0.35'],['ecent','rhythm','energy centre in time','0.25–0.75 of the name'],['eskew','rhythm','energy skew','−1.5 … +1.5']];
const RF_GROUPS=['pitch','resonance','timbre','articulation','rhythm'];
const RG=[ // genes
 ['tap','taproot dominance','fibrous mat ↔ one dominant taproot'],['nprim','primary roots','1 ↔ 8'],['depth','depth ↔ spread','wide and shallow ↔ deep and narrow'],['angle','branching angle','steep ↔ near-horizontal laterals'],
 ['inter','interbranch distance','dense ↔ sparse branching'],['order','maximum order','2 ↔ 5'],['decay','lateral length','short ↔ long laterals'],['gravi','gravitropism','wandering ↔ strongly downward'],
 ['tort','tortuosity','straight ↔ winding'],['asym','asymmetry','radial ↔ one-sided'],['asymDir','asymmetry direction','0–360°'],['fine','coarse ↔ fine','few thick roots ↔ many fine roots and hairs'],
 ['taper','taper','blunt ↔ fine-tapered'],['layer','layering','even ↔ concentrated in a depth band'],['layerAt','layer depth','near the surface ↔ deep'],['pulse','growth pulses','continuous ↔ pulsed by the voice']];
const RLAB={strategy:'M-C',w:{},gw:{pitch:1,resonance:1,timbre:1,articulation:1,rhythm:1},formation:10,take:.15,contrast:1.8,cmp:[],tests:null,mfScale:null};
for(const f of RF)RLAB.w[f[0]]=1;

/* ---------------- DSP helpers [COMP] */
function rfResample(x,sr,to){if(Math.abs(sr-to)<1)return x;const r=sr/to,n=Math.floor(x.length/r),y=new Float32Array(n);
 // windowed-sinc low-pass at 0.45·to, then interpolation
 const fc=.45*to/sr,K=24,h=new Float32Array(2*K+1);let hs=0;for(let i=-K;i<=K;i++){const v=(i===0?2*fc:Math.sin(TAU*fc*i)/(PI*i))*(.54+.46*Math.cos(PI*i/K));h[i+K]=v;hs+=v}for(let i=0;i<h.length;i++)h[i]/=hs;
 for(let j=0;j<n;j++){const c=j*r,i0=Math.floor(c),fr=c-i0;let a=0,b=0;for(let k=-K;k<=K;k++){const ii=i0+k;if(ii>=0&&ii<x.length)a+=x[ii]*h[k+K];const i2=ii+1;if(i2>=0&&i2<x.length)b+=x[i2]*h[k+K]}y[j]=a+(b-a)*fr}return y}
function rfMel(N,sr,nb,lo,hi){const m=f=>1127*Math.log(1+f/700),im=m_=>700*(Math.exp(m_/1127)-1);const ml=m(lo),mh=m(hi),pts=[];for(let i=0;i<nb+2;i++)pts.push(im(ml+(mh-ml)*i/(nb+1))*N/sr);
 const F=[];for(let b=0;b<nb;b++){const a=pts[b],c=pts[b+1],d=pts[b+2],w=new Float32Array(N/2);for(let k=0;k<N/2;k++){w[k]=k<a||k>d?0:k<=c?(k-a)/(c-a):(d-k)/(d-c)}F.push(w)}return F}
function rfLPC(fr,p){const n=fr.length,r=new Float64Array(p+1);for(let l=0;l<=p;l++){let s=0;for(let i=0;i<n-l;i++)s+=fr[i]*fr[i+l];r[l]=s}if(r[0]<=0)return null;r[0]*=1.0001;
 const a=new Float64Array(p+1);a[0]=1;let e=r[0];for(let i=1;i<=p;i++){let k=-r[i];for(let j=1;j<i;j++)k-=a[j]*r[i-j];k/=e;const t=a.slice();for(let j=1;j<i;j++)a[j]=t[j]+k*t[i-j];a[i]=k;e*=1-k*k;if(e<=0)return null}return a}
function rfFormants(a,sr){const K=200,env=[];for(let k=0;k<K;k++){const w=PI*(k*5000/K)/(sr/2);let re=0,im=0;for(let j=0;j<a.length;j++){re+=a[j]*Math.cos(w*j);im-=a[j]*Math.sin(w*j)}env.push(-Math.log(re*re+im*im+1e-12))}
 const pk=[];for(let k=1;k<K-1;k++)if(env[k]>env[k-1]&&env[k]>=env[k+1])pk.push(k*5000/K);const F1=pk.find(f=>f>=220&&f<=1000)||0,F2=F1?pk.find(f=>f>F1+250&&f<=3000)||0:0;return[F1,F2]}
const rn=(v,a,b)=>clamp((v-a)/(b-a)),rnl=(v,a,b)=>v>0?clamp(Math.log(v/a)/Math.log(b/a)):0;
const median=a=>{if(!a.length)return 0;const s=[...a].sort((p,q)=>p-q);return s[s.length>>1]},pct=(a,p)=>{if(!a.length)return 0;const s=[...a].sort((x,y)=>x-y);return s[Math.min(s.length-1,Math.floor(p*s.length))]};

/* ---------------- analysis: everything at 16 kHz, 32 ms frames every 10 ms */
function voiceFeatures(x0,sr0){const SR=16000,x=rfResample(x0,sr0,SR);let dc=0;for(let i=0;i<x.length;i++)dc+=x[i];dc/=x.length||1;for(let i=0;i<x.length;i++)x[i]-=dc;
 const N=512,H=160,nf=Math.floor((x.length-N-240)/H);if(nf<8)return null;const win=new Float32Array(N);for(let i=0;i<N;i++)win[i]=.5-.5*Math.cos(TAU*i/(N-1));
 const MEL=RF_MEL||(RF_MEL=rfMel(N,SR,26,60,7600)),fr=[];let prev=null;
 for(let f=0;f<nf;f++){const o=f*H;let e=0;for(let i=0;i<N;i++)e+=x[o+i]*x[o+i];const rms=Math.sqrt(e/N),db=20*Math.log10(rms+1e-9);
  const re=new Float32Array(N),im=new Float32Array(N);for(let i=0;i<N;i++)re[i]=x[o+i]*win[i];const mag0=fftMag(re,im);fr.push({db,rms,mag0,o});}
 // noise profile from the quietest frames, subtracted from every spectrum (robust to room noise and microphone hiss)
 {const q=pct(fr.map(a=>a.db),.12),qs=fr.filter(a=>a.db<=q+2);const nz=new Float32Array(N/2);for(const a of qs)for(let k=0;k<N/2;k++)nz[k]+=a.mag0[k]/qs.length;
  for(const a of fr){const m=new Float32Array(N/2);for(let k=0;k<N/2;k++)m[k]=Math.max(a.mag0[k]-1.5*nz[k],a.mag0[k]*.03);a.mag=m}}
 for(let f=0;f<nf;f++){const A_=fr[f],o=A_.o,mag=A_.mag;
  let s=0,c=0,l2=0,lg=0,cnt=0;for(let k=3;k<N/2;k++){const m=mag[k]+1e-9,fq=k*SR/N;s+=m;c+=m*fq;l2+=m*m;if(fq>100&&fq<7000){lg+=Math.log(m*m);cnt++}}const cent=c/s;
  let bwv=0;for(let k=3;k<N/2;k++)bwv+=mag[k]*(k*SR/N-cent)**2;const bw=Math.sqrt(bwv/s);let acc=0,roll=0;for(let k=3;k<N/2;k++){acc+=mag[k]*mag[k];if(acc>=.85*l2){roll=k*SR/N;break}}
  let pw=0;for(let k=3;k<N/2;k++)if(k*SR/N>100&&k*SR/N<7000)pw+=mag[k]*mag[k];const flat=Math.exp(lg/cnt)/(pw/cnt+1e-18);
  const L=Math.sqrt(l2)||1,nm=new Float32Array(N/2);for(let k=0;k<N/2;k++)nm[k]=mag[k]/L;let flux=0;if(prev)for(let k=3;k<N/2;k++){const d=nm[k]-prev[k];if(d>0)flux+=d}prev=nm;
  const melE=MEL.map(w=>{let a=0;for(let k=0;k<N/2;k++)a+=w[k]*mag[k]*mag[k];return a}),mxE=Math.max(...melE),mel=melE.map(a=>Math.log(Math.max(a,mxE*3e-5)+1e-12)),mf=[];/* 45 dB floor below the strongest band: robust to noise and band limits */for(let q=1;q<=8;q++){let a=0;for(let b=0;b<26;b++)a+=mel[b]*Math.cos(PI*q*(b+.5)/26);mf.push(a*Math.sqrt(2/26))}
  // pitch: normalised autocorrelation 70–400 Hz, smallest lag within 4 % of the best (avoids sub-octave errors)
  const W=400,l0=40,l1=229;let e0=0;for(let i=0;i<W;i++)e0+=x[o+i]*x[o+i];const rr=new Float32Array(l1+1);let best=0;
  if(e0>1e-7)for(let Lg=l0;Lg<=l1;Lg++){let cc=0,e1=0;for(let i=0;i<W;i++){cc+=x[o+i]*x[o+i+Lg];e1+=x[o+i+Lg]*x[o+i+Lg]}const v=cc/Math.sqrt(e0*e1+1e-12);rr[Lg]=v;if(v>best)best=v}
  let lag=0;if(best>.5)for(let Lg=l0+1;Lg<l1;Lg++)if(rr[Lg]>=best*.96&&rr[Lg]>=rr[Lg-1]&&rr[Lg]>=rr[Lg+1]){lag=Lg;break}
  Object.assign(A_,{cent,bw,roll,flat,flux,mf,harm:best,f0:lag?SR/lag:0});A_.mag0=A_.mag=null}
 // activity relative to the recording's own peak (level-independent)
 const dbs=fr.map(a=>a.db),peak=Math.max(...dbs),floor=pct(dbs,.1),thr=Math.max(floor+9,peak-38);fr.forEach(a=>{a.act=a.db>thr;a.voiced=a.act&&a.f0>0&&a.harm>.6});
 let a0=fr.findIndex(a=>a.act),a1=fr.length-1-[...fr].reverse().findIndex(a=>a.act);if(a0<0)return null;
 // close tiny gaps, drop tiny islands
 const act=fr.map(a=>a.act);for(let i=a0;i<=a1;i++)if(!act[i]){let j=i;while(j<=a1&&!act[j])j++;if(j-i<6)for(let k=i;k<j;k++)act[k]=true;i=j}
 const span=fr.slice(a0,a1+1),A=span.filter((a,i)=>act[a0+i]);if(A.length<6)return null;const V=A.filter(a=>a.voiced),dt=H/SR;
 // pitch
 const st=V.map(a=>12*Math.log2(a.f0/70)),f0m=V.length?70*2**(median(st)/12):0;let dv=[];for(let i=a0+1;i<=a1;i++)if(fr[i].voiced&&fr[i-1].voiced){const d=Math.abs(12*Math.log2(fr[i].f0/fr[i-1].f0));if(d<4)dv.push(d)}
 let slope=0;if(V.length>4){const ts=span.map((a,i)=>[i*dt,a]).filter(p=>p[1].voiced),mt=ts.reduce((s,p)=>s+p[0],0)/ts.length,ms=ts.reduce((s,p)=>s+12*Math.log2(p[1].f0/70),0)/ts.length;let nu=0,de=0;for(const[t,a]of ts){nu+=(t-mt)*(12*Math.log2(a.f0/70)-ms);de+=(t-mt)**2}slope=de?nu/de*(span.length*dt):0}
 // formants from LPC on the most periodic frames (pre-emphasis, Hamming, order 16)
 const F1s=[],F2s=[];for(const a of [...V].sort((p,q)=>q.harm-p.harm).slice(0,40)){const n=480,w=new Float64Array(n);for(let i=0;i<n;i++){const s0=x[a.o+i+1]-.97*x[a.o+i];w[i]=s0*(.54-.46*Math.cos(TAU*i/(n-1)))}const c=rfLPC(w,16);if(!c)continue;const[f1,f2]=rfFormants(c,SR);if(f1)F1s.push(f1);if(f2)F2s.push(f2)}
 // syllables: prominent peaks of the smoothed level
 const sm=span.map((a,i)=>{let s=0,n=0;for(let k=-3;k<=3;k++){const b=span[i+k];if(b){s+=b.db;n++}}return s/n});const syl=[];
 for(let i=2;i<sm.length-2;i++){if(!act[a0+i]||sm[i]<sm[i-1]||sm[i]<sm[i+1])continue;let lmin=sm[i],rmin=sm[i];for(let k=i-1;k>=0&&k>i-40;k--){lmin=Math.min(lmin,sm[k]);if(sm[k]>sm[i])break}for(let k=i+1;k<sm.length&&k<i+40;k++){rmin=Math.min(rmin,sm[k]);if(sm[k]>sm[i])break}
  if(sm[i]-Math.max(lmin,rmin)>=4&&sm[i]>peak-28&&(!syl.length||i-syl[syl.length-1]>=9))syl.push(i)}
 if(!syl.length)syl.push(sm.indexOf(Math.max(...sm)));
 const atk=[],dec=[];for(const i of syl){let k=i;while(k>0&&sm[k]>sm[i]-15&&i-k<30)k--;atk.push((i-k)*dt*1000);let j=i;while(j<sm.length-1&&sm[j]>sm[i]-15&&j-i<40)j++;dec.push((j-i)*dt*1000)}
 const dbA=A.map(a=>a.db),E=span.map((a,i)=>act[a0+i]?10**(a.db/10):0),Es=E.reduce((p,q)=>p+q,0)||1;let ec=0;E.forEach((e,i)=>ec+=e*i/(span.length-1||1));ec/=Es;let m2=0,m3=0;E.forEach((e,i)=>{const d=i/(span.length-1||1)-ec;m2+=e*d*d;m3+=e*d*d*d});m2/=Es;m3/=Es;const skew=m2>0?m3/Math.pow(m2,1.5):0;
 const mean=k=>A.reduce((s,a)=>s+a[k],0)/A.length,mfm=[];for(let q=0;q<8;q++)mfm.push(A.reduce((s,a)=>s+a.mf[q],0)/A.length);
 const activeSec=A.length*dt,pauseR=1-A.length/span.length;
 const raw={f0:Math.round(f0m),f0range:+(pct(st,.9)-pct(st,.1)).toFixed(2),f0var:+median(dv).toFixed(3),f0slope:+slope.toFixed(2),F1:Math.round(median(F1s)),F2:Math.round(median(F2s)),harm:+(V.length?median(A.map(a=>a.harm)):0).toFixed(3),
  cent:Math.round(mean('cent')),bw:Math.round(mean('bw')),roll:Math.round(mean('roll')),flat:+mean('flat').toFixed(4),mf:mfm.map(v=>+v.toFixed(3)),flux:+mean('flux').toFixed(4),
  attack:Math.round(median(atk)),decay:Math.round(median(dec)),dynr:+(pct(dbA,.9)-pct(dbA,.1)).toFixed(1),unv:+(1-V.length/A.length).toFixed(3),rate:+(syl.length/activeSec).toFixed(2),pause:+pauseR.toFixed(3),ecent:+ec.toFixed(3),eskew:+skew.toFixed(2),
  syllables:syl.length,activeSec:+activeSec.toFixed(2),spanSec:+(span.length*dt).toFixed(2),voicedFrames:V.length};
 const MS=[8,5,4,3,3,3,2.5,2.5],MO=[18,2,0,-1,0,1,0,-1];
 const n={f0:raw.f0?rnl(raw.f0,70,400):.5,f0range:rn(raw.f0range,0,14),f0var:rn(raw.f0var,0,.5),f0slope:rn(raw.f0slope,-8,8),F1:raw.F1?rn(raw.F1,300,750):.5,F2:raw.F2?rn(raw.F2,800,1600):.5,harm:rn(raw.harm,.9,1),
  cent:rnl(raw.cent,400,2500),bw:rn(raw.bw,300,2000),roll:rnl(raw.roll,300,2000),flat:rn(raw.flat,0,.08),flux:rn(raw.flux,.2,.8),attack:1-rn(raw.attack,10,200),decay:rn(raw.decay,20,250),dynr:rn(raw.dynr,3,30),unv:rn(raw.unv,0,.6),
  rate:rn(raw.rate,1,5),pause:rn(raw.pause,0,.35),ecent:rn(raw.ecent,.25,.75),eskew:rn(raw.eskew,-1.5,1.5)};
 for(let q=0;q<8;q++)n['mf'+(q+1)]=.5+.5*Math.tanh((mfm[q]-MO[q])/MS[q]);
 // the score: the name's time-course, 96 points, all level-relative
 const K=96,sc={env:[],pn:[],flux:[],voiced:[],syl:syl.map(i=>i/(span.length-1||1)),pauses:[]};const fx=Math.max(...span.map(a=>a.flux))||1;
 for(let k=0;k<K;k++){const i=Math.round(k/(K-1)*(span.length-1)),a=span[i];sc.env.push(act[a0+i]?clamp((a.db-peak+40)/40):0);sc.pn.push(a.voiced&&f0m?clamp(12*Math.log2(a.f0/f0m)/6,-1,1):0);sc.flux.push(a.flux/fx);sc.voiced.push(a.voiced?1:0)}
 for(let i=0;i<span.length;i++)if(!act[a0+i]){let j=i;while(j<span.length&&!act[a0+j])j++;sc.pauses.push([i/(span.length-1),j/(span.length-1)]);i=j}
 // a 400-point min/max envelope of the active span, for the technical view (samples are discarded after this)
 const env=new Float32Array(800);let pk=1e-6;const s0=span[0].o,s1=span[span.length-1].o+N;for(let i=s0;i<s1;i++)pk=Math.max(pk,Math.abs(x[i]));for(let k=0;k<400;k++){let mn=0,mx=0;const b0=s0+Math.floor(k*(s1-s0)/400),b1=s0+Math.floor((k+1)*(s1-s0)/400);for(let i=b0;i<b1;i++){if(x[i]<mn)mn=x[i];if(x[i]>mx)mx=x[i]}env[2*k]=mn/pk;env[2*k+1]=mx/pk}
 let h=2166136261;for(let i=s0;i<Math.min(s1,s0+4000);i+=7)h=Math.imul(h^Math.round(x[i]/pk*1e4),16777619);
 return{raw,n,score:sc,env,seed:h>>>0,sr:sr0,seconds:+(x0.length/sr0).toFixed(2)}}
let RF_MEL=null;

/* ---------------- strategies: features → genome [DES] */
function rfWeighted(n){const o={};for(const[k,g]of RF){const w=RLAB.w[k]*RLAB.gw[g];o[k]=clamp(.5+(n[k]-.5)*w)}return o}
const RF_PAIRED={ // M-A: interpretable pairs (Research F §4); each gene = weighted mean of its sources
 tap:[['harm',.4],['f0range',-.3],['bw',-.3]],nprim:[['F1',.65],['rate',.35]],depth:[['f0',-.75],['cent',-.25]],angle:[['F2',.5],['f0range',.2],['mf3',.3]],
 inter:[['rate',-.6],['flux',-.4]],order:[['bw',.5],['flux',.5]],decay:[['decay',.4],['mf4',.3],['mf5',.3]],gravi:[['f0slope',-.7],['harm',.3]],
 tort:[['f0var',.4],['f0range',.3],['flux',.3]],asym:[['mf2',.5],['mf3',.5]],asymDir:[['mf6',.5],['mf7',.5]],fine:[['cent',.4],['flat',.2],['bw',.4]],
 taper:[['roll',-.5],['attack',.5]],layer:[['eskew',.5],['pause',.5]],layerAt:[['ecent',1]],pulse:[['dynr',.5],['attack',.5]]};
let RF_MATRIX=null;
function rfMatrix(){if(RF_MATRIX)return RF_MATRIX;const R=rng(hash('M-B timbre space v4'));RF_MATRIX=RG.map(()=>RF.map(()=>R()<.45?(R()*2-1):0));return RF_MATRIX}
function rootGenome(n,strategy){const f=rfWeighted(n),c=RLAB.contrast,gA={},gB={};
 for(const[k]of RG){const src=RF_PAIRED[k];let s=0,ws=0;for(const[fk,w]of src){s+=(w<0?1-f[fk]:f[fk])*Math.abs(w);ws+=Math.abs(w)}gA[k]=clamp(.5+(s/ws-.5)*c)}
 // asymmetry strength from the distance of the two MFCC shapes from neutral, its direction from two others (an angle)
 gA.asym=clamp(Math.hypot(f.mf2-.5,f.mf3-.5)*1.6*c);gA.asymDir=(Math.atan2(f.mf7-.5,f.mf6-.5)/TAU+1)%1;
 const M=rfMatrix();RG.forEach(([k],i)=>{let s=0,nz=0;RF.forEach(([fk],j)=>{if(M[i][j]){s+=M[i][j]*(f[fk]-.5);nz++}});gB[k]=clamp(.5+.5*Math.tanh(s/Math.sqrt(nz||1)*2.2*c))});
 if(strategy==='M-A')return gA;if(strategy==='M-B')return gB;
 const g={};for(const[k]of RG)g[k]=k==='asymDir'?gA[k]:clamp(gA[k]+(gB[k]-.5)*.45);return g}
function genomeDist(a,b){let s=0,n=0;for(const[k]of RG){if(k==='asymDir'){const d=Math.abs(a[k]-b[k]);s+=(Math.min(d,1-d)*2*Math.min(a.asym,b.asym))**2}else s+=(a[k]-b[k])**2;n++}return Math.sqrt(s/n)}

/* ---------------- growth: an architecture model (CRootBox-like) driven by the genome and read against the score [COMP/DES]
   Every random draw comes from a stream named by the root's position in the hierarchy (e.g. "0.3.1"), NOT by the
   recording, so the same genome gives the same system and a slightly different genome a slightly different one.
   "take variation" adds a small part that does depend on the individual recording (Q-P02-28). */
function growRootSystem(G,score,seed,opt){opt=Object.assign({dens:1,budget:650},opt);let last=null;for(let i=0;i<5;i++){const r=growRootSystem1(G,score,seed,opt);const nb=r.branches.length;if(i===4||(nb>=45&&nb<opt.budget*.98))return r;if(last&&((last<45)!==(nb<45)))return r;last=nb;opt.dens*=nb<45?.62:1.7}}
function growRootSystem1(G,score,seed,opt){const take=opt.take??RLAB.take;
 const scAt=(arr,u)=>{const p=clamp(u)*(arr.length-1),i=Math.floor(p),f=p-i;return arr[i]+((arr[Math.min(arr.length-1,i+1)]??arr[i])-arr[i])*f};
 const maxOrder=1+Math.round(1+G.order*3),BUD=opt.budget||650;// orders 0..maxOrder-1
 const nPrim=G.tap>.62?1+Math.round(G.nprim*2.4):Math.max(2,Math.round(lerp(2,4,G.nprim)+(1-G.tap)*lerp(2,8,G.nprim))),ds=1.6,asV=[Math.cos(G.asymDir*TAU),0,Math.sin(G.asymDir*TAU)];
 const wBase=lerp(.9,2.5,G.tap)*lerp(1.15,.6,G.fine),WK=[1,.5,.3,.18,.12];const branches=[],hairs=[];let pts=0;
 const L0=100*lerp(.75,1.3,G.depth);
 function grow(path,k,p0,d0,L,w0,tStart,uStart,parentId){if(branches.length>=BUD)return;const R=rng(hash('rt',path)),J=rng(hash('take',seed,path));const rj=()=>(R()-.5)+(J()-.5)*take*2;
  const b={gen:k,parent:parentId,pts:[[p0[0],p0[1],p0[2],w0]],t:[tStart],path,_last:0};branches.push(b);let p=p0.slice(),d=norm(d0),ax=perp(d),s=0,t=tStart;
  const gk=lerp(.003,.07,G.gravi)*[1,.4,.2,.12,.08][k]*(k===0?lerp(.08,1,G.depth**1.5):lerp(.4,1,G.depth)),tor=lerp(.035,.24,G.tort)*(k?1.2:1),asy=G.asym*(k?.035:.02);
  let cv_=0;const v=1/(.72*opt.T/L0)*[1,.85,.7,.6,.5][k]/(k?1:1);// length per second
  let nextBr=L*lerp(.05,.12,R())+(k===0?2:0),roll=R()*TAU;const kinks=score.syl.map(u=>u).filter(u=>u>uStart);let ki=0;
  const lat=[];
  while(s<L&&pts<26000){const u=uStart+(1-uStart)*(s/L),env=scAt(score.env,u),pn=scAt(score.pn,u);
   // direction: gravitropism, tortuosity (seeded random walk + the voice's own pitch movement), asymmetry, soil surface
   cv_+=(rj()*tor*2.2-cv_)*lerp(.08,.3,G.tort);d=rotv(d,ax,pn*(.02+G.tort*.06)+cv_+rj()*tor*.4);ax=norm(rotv(ax,d,rj()*tor*1.5));d=norm([d[0]+asV[0]*asy,d[1]+gk,d[2]+asV[2]*asy]);
   if(p[1]<4&&d[1]<.15){d[1]=.15+Math.abs(d[1]);d=norm(d)}
   if(ki<kinks.length&&u>=kinks[ki]){d=rotv(d,ax,(R()<.5?-1:1)*G.pulse*(.25+.35*R())*(k<2?1:.5));ki++}
   ax=norm(cross(cross(d,ax),d));
   p=[p[0]+d[0]*ds,p[1]+d[1]*ds,p[2]+d[2]*ds];s+=ds;
   const rate=v*(1-.75*G.pulse+1.5*G.pulse*env);t+=ds/Math.max(.05,rate);
   const w=w0*(1-G.taper*.78*s/L)*(1+G.pulse*.35*(env-.5));if(s-b._last>=(L>40?3.2:2.2)){b.pts.push([p[0],p[1],p[2],w]);b.t.push(t);b._last=s;pts++}
   // laterals
   if(k<maxOrder-1&&s>=nextBr&&s<L*.9){const depthN=p[1]/L0,lay=1-G.layer+G.layer*1.9*Math.exp(-((depthN-lerp(.05,.85,G.layerAt))**2)/(2*.13*.13));
    const ll=L*lerp(.15,.85,G.decay)*lay*(1-.55*s/L)*lerp(.8,1.2,R());
    if(ll>4){roll+=2.39996+rj()*.5;const th=lerp(32,90,G.angle)*RAD+rj()*.25;let n0=rotv(perp(d),d,roll);const dl=norm(rotv(d,norm(cross(d,n0)),th));lat.push([path+'.'+lat.length,k+1,p.slice(),dl,ll,w0*WK[k+1]/WK[k]*lerp(1,.75,G.fine),t,u])}
    const sp=lerp(1.8,10,G.inter)*opt.dens*lerp(1.25,.55,G.fine)*(k?1.25:1)*(1-.45*G.pulse*(env-.5)*2);nextBr+=Math.max(1.4,sp*lerp(.75,1.25,R()))}
   if(G.fine>.25&&k>=maxOrder-2&&R()<(G.fine-.25)*.25&&hairs.length<500){const hd=norm(rotv(perp(d),d,R()*TAU));hairs.push({p:p.slice(),d:hd,l:lerp(2,7,R()),t})}}
  b.t1=t;for(const a of lat)grow(a[0],a[1],a[2],a[3],a[4],a[5],a[6]+.15,a[7],branches.indexOf(b))}
 for(let i=0;i<nPrim;i++){const R=rng(hash('prim',i)),main=i===0;
  const az=i*2.39996+(R()-.5)*.6+(G.asym>.3?Math.atan2(asV[2],asV[0])*G.asym*.6:0),
   th=(main&&G.tap>.5?lerp(4,25,1-G.depth):lerp(12,82,1-G.depth)+(R()-.5)*18)*RAD,
   d=[Math.sin(th)*Math.cos(az),Math.cos(th),Math.sin(th)*Math.sin(az)];
  const L=L0*(main?1:lerp(.3,1,1-G.tap))*(G.tap<.4?lerp(.8,1.1,R()):1)*lerp(.85,1.1,R()),w=wBase*(main?1:lerp(.45,1,1-G.tap));
  grow(String(i),0,[Math.cos(az)*2.5,2+i*.25,Math.sin(az)*2.5],d,L,w,(i/Math.max(1,nPrim))*opt.T*.25*(1-G.tap*.5),0,-1)}
 // timing → fractions of the formation time
 let tMax=0;for(const b of branches)tMax=Math.max(tMax,b.t1||0);for(const h of hairs)tMax=Math.max(tMax,h.t);const kT=1/(tMax||1);
 let depth=1,spread=1,len=0,cx=0,cz=0,ly=0;for(const b of branches){for(let i=0;i<b.pts.length;i++){const q=b.pts[i];depth=Math.max(depth,q[1]);spread=Math.max(spread,Math.hypot(q[0],q[2]));if(i){const r=b.pts[i-1],l=Math.hypot(q[0]-r[0],q[1]-r[1],q[2]-r[2]);len+=l;cx+=q[0]*l;cz+=q[2]*l;ly+=q[1]*l}}}
 const ext=Math.max(depth,spread*.95);
 return{branches:branches.filter(b=>b.pts.length>=2).map(b=>({gen:b.gen,parent:b.parent,path:b.path,t0:b.t[0]*kT,t1:b.t[b.t.length-1]*kT,pts:b.pts})),hairs:hairs.map(h=>({t0:h.t*kT,pts:[[h.p[0],h.p[1],h.p[2],.25],[h.p[0]+h.d[0]*h.l,h.p[1]+h.d[1]*h.l,h.p[2]+h.d[2]*h.l,.12]]})),
  ext,nPrim,maxOrder}}

/* ---------------- morphology descriptors (measured on the grown system, scale-free) [COMP] */
function rootMorph(sys){const B=sys.branches,ext=sys.ext;let depth=0,spread=0,len=0,fine=0,cx=0,cz=0,cy=0,tort=0,tn=0,ang=0,an=0;const byPath={};B.forEach(b=>byPath[b.path]=b);
 for(const b of B){let l=0;for(let i=1;i<b.pts.length;i++){const q=b.pts[i],r=b.pts[i-1],d=Math.hypot(q[0]-r[0],q[1]-r[1],q[2]-r[2]);l+=d;cx+=q[0]*d;cz+=q[2]*d;cy+=q[1]*d}
  for(const q of b.pts){depth=Math.max(depth,q[1]);spread=Math.max(spread,Math.hypot(q[0],q[2]))}len+=l;if(b.gen>=2)fine+=l;const a=b.pts[0],z=b.pts[b.pts.length-1],ch=Math.hypot(z[0]-a[0],z[1]-a[1],z[2]-a[2]);if(l>8){tort+=l/Math.max(1,ch);tn++}
  if(b.gen===1&&b.pts.length>2){const par=byPath[b.path.split('.').slice(0,-1).join('.')];if(par){const d1=norm([b.pts[1][0]-a[0],b.pts[1][1]-a[1],b.pts[1][2]-a[2]]);let best=null,bd=1e9;for(let i=1;i<par.pts.length;i++){const q=par.pts[i],dd=Math.hypot(q[0]-a[0],q[1]-a[1],q[2]-a[2]);if(dd<bd){bd=dd;best=norm([q[0]-par.pts[i-1][0],q[1]-par.pts[i-1][1],q[2]-par.pts[i-1][2]])}}if(best){ang+=Math.acos(clamp(dot(d1,best),-1,1))/RAD;an++}}}}
 return{depthToSpread:+(depth/Math.max(1,spread)).toFixed(2),totalLength:+(len/ext).toFixed(1),branches:B.length,maxOrder:Math.max(...B.map(b=>b.gen))+1,primaries:sys.nPrim,centroidDepth:+(cy/len/Math.max(1,depth)).toFixed(2),
  asymmetry:+(Math.hypot(cx,cz)/len/Math.max(1,spread)).toFixed(2),fineShare:+(fine/len).toFixed(2),tortuosity:+(tort/Math.max(1,tn)).toFixed(2),lateralAngle:an?Math.round(ang/an):0,hairs:sys.hairs.length}}
const MORPH_KEYS=[['depthToSpread','depth : spread',0,3],['totalLength','total length (× extent)',0,60],['branches','branches',0,900],['maxOrder','orders',1,5],['primaries','primary roots',1,8],['centroidDepth','mass centre depth',0,1],['asymmetry','asymmetry',0,.6],['fineShare','fine-root share',0,1],['tortuosity','tortuosity',1,1.6],['lateralAngle','lateral angle (°)',0,90]];
function morphDist(a,b){let s=0;for(const[k,,lo,hi]of MORPH_KEYS)s+=((a[k]-b[k])/(hi-lo))**2;return Math.sqrt(s/MORPH_KEYS.length)}

/* ---------------- one record per recording: features kept, samples discarded */
function rootsRecord(F,source,label){const rec={id:hash(F.seed,source,Date.now(),Math.random()),name:label||source,source,F,seconds:F.seconds,v4:true};rootsRegrow(rec);return rec}
function rootsRegrow(rec){const G=rootGenome(rec.F.n,RLAB.strategy);rec.G=G;rec.strategy=RLAB.strategy;const sys=growRootSystem(G,rec.F.score,rec.F.seed,{T:RLAB.formation});rec.sys=sys;rec.morph=rootMorph(sys);
 rec.imported={v4:true,ext:sys.ext,timed:true,branches:sys.branches.map(b=>({gen:b.gen,parent:b.parent,t0:b.t0,t1:b.t1,pts:b.pts})),hairs:sys.hairs,parameters:{}};
 const r=rec.F.raw;rec.voice={source:rec.source,duration:r.activeSec,meanAmplitude:.5,meanPitchHz:r.f0,pitchRange:Math.round(r.f0?r.f0*(2**(r.f0range/12)-1):0),meanCentroidHz:r.cent,meanTexture:+clamp(r.flat*3).toFixed(2),phrases:1+Math.round(r.pause*4),pauses:Math.round(r.pause*4),onsets:r.syllables,sig:rec.F.seed};
 rec.g={seed:rec.F.seed,stats:{phrases:sys.nPrim,branches:sys.branches.length,hairs:sys.hairs.length,maxGen:sys.maxOrder-1}};
 rec.P=null;return rec}
function rootsPrepare(rec){if(rec.P&&rec._dens===app.dens)return rec;const G0=makeGenotype(app.arch,app.seed,rec.voice,false);const Pr=build(G0,rec.voice,rec.imported);genUnits(Pr,1.2);rec.P=Pr;rec.res=resolve(Pr,[],app.mapping);
 rec.rootEnd=Math.max(...Pr.organs.filter(o=>o.kind==='root').map(o=>o.birth+o.grow));rec.metrics=rootMetrics(Pr);rec._dens=app.dens;return rec}

/* ---------------- test voices: a small source-filter synthesiser (glottal pulses + 4 formant resonators + noise),
   saying the same made-up name, with continuous speaker parameters. Clearly not people. [COMP] */
const TEST_NAME=[['n',.07],['a',.17],['l',.06],['i',.13],['s',.08],['o',.22]];
const VOW={a:[730,1150,2500,3500],i:[300,2200,2900,3700],o:[500,850,2450,3400],e:[480,1900,2550,3500],u:[330,900,2300,3300],n:[300,1300,2500,3500],l:[360,1100,2600,3500],m:[280,1000,2400,3400],s:[400,1600,2600,4500]};
function synthVoice(sp,sr){sr=sr||44100;const R=rng(hash('take',sp.take||0,sp.f0,sp.vt));const sy=sp.script||TEST_NAME,tempo=sp.tempo||1;
 const segs=sy.map(([c,d])=>({c,d:d/tempo})),sylDur=segs.reduce((a,s)=>a+s.d,0),t0=.12,n=Math.floor((t0+sylDur+.25)*sr),y=new Float32Array(n);
 // Klatt-style cascade of 4 formant resonators (unity gain at 0 Hz), excited by the derivative of a Rosenberg glottal pulse plus aspiration noise
 const st=[[0,0],[0,0],[0,0],[0,0]],BW=[70,95,140,200];let cf=[...VOW[segs[0].c]],ph=0,gPrev=0,nzS=0;
 for(let i=0;i<n;i++){const tt=i/sr-t0;if(tt<0||tt>sylDur){continue}let acc=0,k=0;for(;k<segs.length-1;k++){if(tt<acc+segs[k].d)break;acc+=segs[k].d}const s=segs[k],u=(tt-acc)/s.d;
  const tgt=VOW[s.c];for(let j=0;j<4;j++)cf[j]+=(tgt[j]*sp.vt*(j===3?.97:1)-cf[j])*.0035;
  const pos=tt/sylDur,f0=sp.f0*2**(((sp.intonation||0)*(pos-.3)+(sp.wobble||0)*Math.sin(tt*TAU*5))/12)*(1+(R()-.5)*.012);ph+=f0/sr;if(ph>=1)ph-=1;
  const g=ph<.4?.5*(1-Math.cos(PI*ph/.4)):ph<.47?Math.cos(PI*(ph-.4)/.14):0,dg=(g-gPrev)*sr/f0*.05;gPrev=g;
  nzS=nzS*.3+(R()*2-1)*.7;const br=sp.breath||.05,nasal='nlm'.includes(s.c),fric=s.c==='s'||s.c==='h';
  const env=(nasal?.42:1)*sm(Math.min(1,u*s.d/(sp.atk||.025)))*sm(Math.min(1,(1-u)*s.d/.025))*(1+(sp.accent||0)*(k===1?.6:0));
  let x=(fric?0:dg*(1-br))+nzS*(br*.6+(fric?.8:0)*(g>.2?1:.6));
  for(let j=0;j<4;j++){const T=1/sr,C=-Math.exp(-2*PI*BW[j]*T),B=2*Math.exp(-PI*BW[j]*T)*Math.cos(TAU*cf[j]*T),A=1-B-C;const v=A*x+B*st[j][0]+C*st[j][1];st[j][1]=st[j][0];st[j][0]=v;x=v}
  y[i]=x*env}
 let pk=1e-6;for(let i=0;i<n;i++)pk=Math.max(pk,Math.abs(y[i]));for(let i=0;i<n;i++)y[i]*=.35/pk;return y}
const TEST_SPEAKERS=[{id:'A',f0:110,vt:1,breath:.04,tempo:1,intonation:-3},{id:'B',f0:210,vt:1.17,breath:.12,tempo:1.25,intonation:2},{id:'C',f0:150,vt:1.06,breath:.25,tempo:.8,intonation:-6,atk:.09},
 {id:'D',f0:285,vt:1.28,breath:.06,tempo:1.4,intonation:5,wobble:.6},{id:'E',f0:95,vt:.92,breath:.18,tempo:.9,intonation:0,accent:.8}];

/* ---------------- the test battery (Research F §6) */
function rootsRunTests(){const out={rows:[],systems:[]};const T0=performance.now();const sr=44100;const S=TEST_SPEAKERS[0];
 const an=(x,s)=>{const F=voiceFeatures(x,s);return F?rootsRecord(F,'test',''):null};const base=synthVoice(S,sr),r0=an(base,sr),r0b=an(base,sr);
 const geoHash=r=>hash(JSON.stringify(r.sys.branches.map(b=>b.pts.map(p=>p.map(v=>v.toFixed(3))))));
 out.rows.push(['1 determinism','same recording twice',genomeDist(r0.G,r0b.G),geoHash(r0)===geoHash(r0b)?'identical geometry':'DIFFERENT geometry']);
 const scale=(x,g)=>x.map(v=>v*g),noise=(x,snr)=>{const R=rng(7);let e=0;for(const v of x)e+=v*v;const s=Math.sqrt(e/x.length)/10**(snr/20);return x.map(v=>v+(R()*2-1)*s*1.73)};
 const rob=[['−12 dB',an(scale(base,.25),sr)],['+6 dB',an(scale(base,2),sr)],['noise, 30 dB SNR',an(noise(base,30),sr)],['resampled to 22.05 kHz',an(rfResample(base,sr,22050),22050)]];
 for(const[l,r]of rob)out.rows.push(['2 robustness',l,genomeDist(r0.G,r.G),'morph '+morphDist(r0.morph,r.morph).toFixed(3)]);
 const vars=[['take 2: 4 % faster, 3 % higher',Object.assign({},S,{tempo:1.04,f0:S.f0*1.03,take:2})],['take 3: 6 % slower, more breath',Object.assign({},S,{tempo:.94,breath:.07,take:3})],['take 4: different intonation',Object.assign({},S,{intonation:-1,take:4})]];
 const vr=vars.map(([l,sp])=>[l,an(synthVoice(sp,sr),sr)]);for(const[l,r]of vr)out.rows.push(['3 related variants',l,genomeDist(r0.G,r.G),'morph '+morphDist(r0.morph,r.morph).toFixed(3)]);
 const sp=TEST_SPEAKERS.map(s=>[s.id,an(synthVoice(s,sr),sr)]);for(const[l,r]of sp.slice(1))out.rows.push(['4 different voices','speaker A ↔ '+l,genomeDist(r0.G,r.G),'morph '+morphDist(r0.morph,r.morph).toFixed(3)]);
 const short=an(synthVoice(Object.assign({},S,{script:TEST_NAME.slice(0,2)}),sr),sr),long=an(synthVoice(Object.assign({},S,{script:[...TEST_NAME,...TEST_NAME.slice(0,4)],tempo:.8}),sr),sr);
 out.rows.push(['5 short vs long',`${short.F.raw.activeSec}s vs ${long.F.raw.activeSec}s`,genomeDist(short.G,long.G),`branches ${short.morph.branches} vs ${long.morph.branches} · length ${short.morph.totalLength} vs ${long.morph.totalLength}`]);
 const mean=a=>a.reduce((p,q)=>p+q,0)/a.length,dR=mean(out.rows.filter(r=>r[0][0]==='2').map(r=>r[2])),dV=mean(out.rows.filter(r=>r[0][0]==='3').map(r=>r[2])),dD=mean(out.rows.filter(r=>r[0][0]==='4').map(r=>r[2]));
 out.summary={dR,dV,dD,ordered:dR<dV&&dV<dD,ms:Math.round(performance.now()-T0)};
 out.systems=[['A',r0],...vr.map(([l,r],i)=>['A take '+(i+2),r]),...sp.slice(1),['A short',short],['A long',long]].map(([l,r])=>{r.name=l;r.source='synthesised test voice';return r});
 RLAB.tests=out;return out}
