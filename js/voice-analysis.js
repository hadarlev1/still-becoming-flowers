'use strict';
/* ===================================================================== voice features (input A)
   Same field names as the voice-to-roots prototype export (05-voice-to-roots.html → parameters). */
function simVoice(seed){const R=rng(hash('voice',seed));const phrases=1+Math.floor(R()*4);
 return{source:'simulated',duration:+lerp(.6,2.6,R()).toFixed(2),meanAmplitude:+lerp(.2,.7,R()).toFixed(2),meanPitchHz:Math.round(lerp(95,250,R())),pitchRange:Math.round(lerp(15,160,R())),meanCentroidHz:Math.round(lerp(600,2600,R())),meanTexture:+lerp(.08,.6,R()).toFixed(2),phrases,pauses:Math.max(0,phrases-1+Math.floor(R()*2)),onsets:2+Math.floor(R()*8),sig:hash('sig',seed)}}

/* ===================================================================== voice analysis (v2, real audio)
   Measurable features only. Raw audio is analysed in the page and then discarded: only these numbers and the
   down-sampled contours are kept (in memory, never stored or sent). Field names match simVoice() and the
   05-voice-to-roots prototype, plus contours used to write the roots. [COMP] */
function fftMag(re,im){const n=re.length;for(let i=1,j=0;i<n;i++){let bit=n>>1;for(;j&bit;bit>>=1)j^=bit;j^=bit;if(i<j){let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t}}
 for(let len=2;len<=n;len<<=1){const ang=-2*PI/len,wr=Math.cos(ang),wi=Math.sin(ang);for(let i=0;i<n;i+=len){let cr=1,ci=0;for(let j=0;j<len/2;j++){const a=i+j,b=a+len/2,tr=re[b]*cr-im[b]*ci,ti=re[b]*ci+im[b]*cr;re[b]=re[a]-tr;im[b]=im[a]-ti;re[a]+=tr;im[a]+=ti;const nr=cr*wr-ci*wi;ci=cr*wi+ci*wr;cr=nr}}}
 const m=new Float32Array(n/2);for(let i=0;i<n/2;i++)m[i]=Math.hypot(re[i],im[i]);return m}
function analyseAudio(x,sr,source){
 const N=1024,H=256,nf=Math.max(1,Math.floor((x.length-N)/H)),fr=[];const win=new Float32Array(N);for(let i=0;i<N;i++)win[i]=.5-.5*Math.cos(TAU*i/(N-1));
 let prev=null;
 for(let f=0;f<nf;f++){const o=f*H;let e=0,z=0;for(let i=0;i<N;i++){const v=x[o+i];e+=v*v;if(i&&(v>=0)!==(x[o+i-1]>=0))z++}const rms=Math.sqrt(e/N);
  const re=new Float32Array(N),im=new Float32Array(N);for(let i=0;i<N;i++)re[i]=x[o+i]*win[i];const mag=fftMag(re,im);
  let sm_=0,cs=0,lg=0,cnt=0;const b0=Math.max(2,Math.floor(100*N/sr)),b1=Math.min(N/2,Math.ceil(6000*N/sr));for(let i=b0;i<b1;i++){const m=mag[i]+1e-9;sm_+=m;cs+=m*i*sr/N;lg+=Math.log(m);cnt++}const cent=cs/sm_,flat=Math.exp(lg/cnt)/(sm_/cnt);
  let flux=0;if(prev)for(let i=2;i<N/2;i++){const d=mag[i]-prev[i];if(d>0)flux+=d}prev=mag;
  // pitch: normalised autocorrelation, 70–400 Hz
  let best=0,lag=0;const l0=Math.floor(sr/400),l1=Math.min(N-1,Math.floor(sr/70));let e0=0;for(let i=0;i<N;i++)e0+=x[o+i]*x[o+i];
  for(let L=l0;L<=l1;L++){let c=0,e1=0;for(let i=0;i<N-L;i++){c+=x[o+i]*x[o+i+L];e1+=x[o+i+L]*x[o+i+L]}const r=c/Math.sqrt(e0*e1+1e-12);if(r>best){best=r;lag=L}}
  fr.push({rms,zcr:z/N,cent,flat,flux,f0:best>.55&&lag?sr/lag:0})}
 const rs=fr.map(a=>a.rms).sort((a,b)=>a-b),floor=rs[Math.floor(rs.length*.2)]||0,peak=rs[rs.length-1]||1e-6,thr=Math.max(floor*2.5,peak*.12,.003);
 const vo=fr.map(a=>a.rms>thr);const dt=H/sr;const segs=[];let s0=-1;for(let i=0;i<=vo.length;i++){if(i<vo.length&&vo[i]){if(s0<0)s0=i}else if(s0>=0){segs.push([s0,i-1]);s0=-1}}
 const merged=[];for(const sg of segs){const l=merged[merged.length-1];if(l&&(sg[0]-l[1])*dt<.08)l[1]=sg[1];else merged.push(sg.slice())}
 const S=merged.filter(sg=>(sg[1]-sg[0]+1)*dt>=.06);if(!S.length)return null;
 const a0=S[0][0],a1=S[S.length-1][1],span=Math.max(1,a1-a0),V=fr.slice(a0,a1+1),Vv=V.filter((a,i)=>vo[a0+i]);
 const f0s=Vv.map(a=>a.f0).filter(v=>v>0).sort((a,b)=>a-b),q=p=>f0s.length?f0s[Math.min(f0s.length-1,Math.floor(p*f0s.length))]:0;
 const fl=Vv.map(a=>a.flux),fm=fl.reduce((a,b)=>a+b,0)/fl.length,fsd=Math.sqrt(fl.reduce((a,b)=>a+(b-fm)**2,0)/fl.length);const ons=[];
 for(let i=a0+1;i<a1;i++)if(vo[i]&&fr[i].flux>fm+1.2*fsd&&fr[i].flux>=fr[i-1].flux&&fr[i].flux>=fr[i+1].flux&&(!ons.length||i-ons[ons.length-1]>4))ons.push(i);
 const K=64,rs_=(fn)=>{const out=new Array(K);for(let k=0;k<K;k++){const i=a0+Math.round(k/(K-1)*span);out[k]=fn(fr[i],i)}return out};
 const meanR=Vv.reduce((a,b)=>a+b.rms,0)/Vv.length;
 const v={source,duration:+((a1-a0+1)*dt).toFixed(2),meanAmplitude:+clamp(meanR/peak*.9).toFixed(2),meanPitchHz:Math.round(q(.5))||0,pitchRange:Math.round(q(.9)-q(.1))||0,
  meanCentroidHz:Math.round(Vv.reduce((a,b)=>a+b.cent,0)/Vv.length),meanTexture:+clamp(Vv.reduce((a,b)=>a+b.flat,0)/Vv.length*3).toFixed(2),phrases:S.length,pauses:Math.max(0,S.length-1),onsets:ons.length+S.length,
  contour:{env:rs_(a=>a.rms/peak),pitch:rs_((a,i)=>vo[i]?a.f0:0),cent:rs_(a=>a.cent),segs:S.map(sg=>[(sg[0]-a0)/span,(sg[1]-a0)/span]),onsets:ons.map(i=>(i-a0)/span)}};
 v.sig=hash(v.duration,v.meanPitchHz,v.pitchRange,v.meanCentroidHz,v.meanTexture,v.phrases,v.onsets,v.contour.env.map(e=>e.toFixed(2)).join());return v}
const REC={ctx:null,stream:null,node:null,buf:[],sr:44100,on:false,level:0,live:new Float32Array(512),t0:0,max:4};
async function recStart(onDone,onErr){try{REC.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:true,autoGainControl:true}})}catch(e){onErr(e);return}
 REC.ctx=REC.ctx||new (window.AudioContext||window.webkitAudioContext)();await REC.ctx.resume();REC.sr=REC.ctx.sampleRate;const src=REC.ctx.createMediaStreamSource(REC.stream);
 REC.node=REC.ctx.createScriptProcessor(2048,1,1);REC.buf=[];REC.on=true;REC.t0=performance.now();REC.onDone=onDone;const mute=REC.ctx.createGain();mute.gain.value=0;
 REC.node.onaudioprocess=e=>{if(!REC.on)return;const d=e.inputBuffer.getChannelData(0);REC.buf.push(new Float32Array(d));let m=0;for(const v of d)m=Math.max(m,Math.abs(v));REC.level=m;REC.live.set(d.subarray(0,512));if(performance.now()-REC.t0>REC.max*1000)recStop()};
 src.connect(REC.node);REC.node.connect(mute);mute.connect(REC.ctx.destination);REC.src=src}
function recStop(){if(!REC.on)return;REC.on=false;try{REC.src.disconnect();REC.node.disconnect()}catch(e){}REC.stream.getTracks().forEach(t=>t.stop());
 const n=REC.buf.reduce((a,b)=>a+b.length,0),x=new Float32Array(n);REC.lastN=n;let o=0;for(const b of REC.buf){x.set(b,o);o+=b.length}REC.buf=[];const v=analyseAudio(x,REC.sr,'microphone');x.fill(0);REC.onDone&&REC.onDone(v)}
async function audioFromFile(file){const ab=await file.arrayBuffer();const ctx=new (window.OfflineAudioContext||window.webkitOfflineAudioContext)(1,44100,44100);const b=await ctx.decodeAudioData(ab);
 const n=Math.min(b.length,b.sampleRate*6),x=new Float32Array(n);for(let c=0;c<b.numberOfChannels;c++){const d=b.getChannelData(c);for(let i=0;i<n;i++)x[i]+=d[i]/b.numberOfChannels}const v=analyseAudio(x,b.sampleRate,'audio file');x.fill(0);return v}

