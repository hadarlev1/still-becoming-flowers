'use strict';
/* ===================================================================== simulated participants (fictional)
   Abstract parameters only; there is no "what happened" anywhere in the data. */
let EVN=0;const ev=o=>Object.assign({id:'e'+(++EVN),label:'Experience',domain:'inner life',onset:10,duration:1,pace:.5,intensity:.5,quality:'mixed',control:.5,predictability:.5,complexity:.4,recurrence:0,interval:3,continuity:'ended',lasting:.5,perspectiveAt:null},o);
const PROFILES=[
 {name:'Participant A (simulated)',arch:'solitary',seed:11,age:34,events:()=>[
  ev({label:'A1',domain:'family',onset:8,duration:3,pace:.15,intensity:.75,quality:'difficult',control:.1,predictability:.1,complexity:.6,lasting:.6,perspectiveAt:26}),
  ev({label:'A2',domain:'work / study',onset:19,duration:4,pace:.8,intensity:.5,quality:'positive',control:.8,predictability:.7,complexity:.3,lasting:.7}),
  ev({label:'A3',domain:'inner life',onset:27,duration:7,pace:.6,intensity:.6,quality:'mixed',control:.4,predictability:.3,complexity:.8,continuity:'ongoing',lasting:.5})]},
 {name:'Participant B (simulated)',arch:'raceme',seed:23,age:52,events:()=>[
  ev({label:'B1',domain:'body',onset:15,duration:.6,pace:.05,intensity:.6,quality:'difficult',control:.2,predictability:.05,complexity:.3,recurrence:2,interval:11,lasting:.4}),
  ev({label:'B2',domain:'place / home',onset:29,duration:2,pace:.4,intensity:.7,quality:'positive',control:.6,predictability:.4,complexity:.5,lasting:.8}),
  ev({label:'B3',domain:'close relationships',onset:38,duration:9,pace:.9,intensity:.45,quality:'neutral',control:.5,predictability:.8,complexity:.4,lasting:.6}),
  ev({label:'B4',domain:'wider world',onset:47,duration:3,pace:.3,intensity:.55,quality:'unclear',control:.2,predictability:.2,complexity:.9,continuity:'ongoing',lasting:.5})]},
 {name:'Participant C (simulated)',arch:'cyme',seed:7,age:23,events:()=>[
  ev({label:'C1',domain:'wider world',onset:12,duration:6,pace:.7,intensity:.4,quality:'unclear',control:.3,predictability:.5,complexity:.7,continuity:'ongoing',lasting:.4}),
  ev({label:'C2',domain:'close relationships',onset:17,duration:.5,pace:.1,intensity:.8,quality:'positive',control:.3,predictability:.1,complexity:.5,lasting:.7}),
  ev({label:'C3',domain:'work / study',onset:20,duration:3,pace:.85,intensity:.65,quality:'difficult',control:.6,predictability:.7,complexity:.6,continuity:'ongoing',lasting:.6})]},
 // v1: a longer, mixed history (ordinary, sudden, recurring, an unexpected positive change, an unclear shared one) with no recovery arc
 {name:'Participant D (simulated)',arch:'capitulum',seed:41,age:61,events:()=>[
  ev({label:'D1',domain:'place / home',onset:6,duration:10,pace:.9,intensity:.5,quality:'positive',control:.7,predictability:.8,complexity:.3,lasting:.8}),
  ev({label:'D2',domain:'body',onset:24,duration:1.5,pace:.08,intensity:.85,quality:'difficult',control:.1,predictability:.05,complexity:.7,lasting:.7}),
  ev({label:'D3',domain:'work / study',onset:30,duration:14,pace:.9,intensity:.35,quality:'neutral',control:.8,predictability:.9,complexity:.2,lasting:.4}),
  ev({label:'D4',domain:'close relationships',onset:41,duration:5,pace:.5,intensity:.7,quality:'mixed',control:.4,predictability:.4,complexity:.9,recurrence:1,interval:7,lasting:.6}),
  ev({label:'D5',domain:'inner life',onset:50,duration:4,pace:.3,intensity:.6,quality:'positive',control:.5,predictability:.2,complexity:.5,continuity:'ongoing',lasting:.5}),
  ev({label:'D6',domain:'wider world',onset:56,duration:3,pace:.6,intensity:.55,quality:'unclear',control:.1,predictability:.3,complexity:.8,lasting:.5})]}];
function randomHistory(seed,age){const R=rng(hash('hist',seed));const n=2+Math.floor(R()*4),out=[];for(let i=0;i<n;i++)out.push(ev({label:'R'+i,domain:DOMAINS[Math.floor(R()*7)],onset:+(R()*age*.9+1).toFixed(1),duration:+(R()*6).toFixed(1),pace:R(),intensity:.3+R()*.6,quality:QUALS[Math.floor(R()*5)],control:R(),predictability:R(),complexity:R(),lasting:R(),continuity:R()<.25?'ongoing':'ended'}));return out}

/* ===================================================================== population (v2, priority 5)
   Sixteen fictional people. Each gets an identity region (all six archetypes and hybrids), its own seed and colours,
   a root system from a simulated recording, and a history drawn from a different "life shape". Shapes vary rhythm,
   intensity, duration, control and lasting impact; quality is drawn per experience, so no shape is a story of
   adversity followed by recovery. Everything here is simulated. */
const SHAPES={
 'quiet, mostly ordinary':R=>[0,1,2].map(i=>({quality:R()<.6?'neutral':'positive',intensity:.2+R()*.25,duration:2+R()*8,pace:.7+R()*.3,lasting:.3+R()*.4,complexity:R()*.4})),
 'one early, significant':R=>[{quality:QUALS[Math.floor(R()*5)],intensity:.8+R()*.2,duration:1+R()*3,pace:R()*.3,lasting:.7+R()*.3,complexity:.5+R()*.4,early:1},{quality:'neutral',intensity:.3,duration:5}],
 'late change':R=>[{quality:'neutral',intensity:.3,duration:8},{quality:R()<.5?'positive':'unclear',intensity:.75+R()*.2,duration:2+R()*3,pace:R()*.5,lasting:.7,complexity:.6,late:1}],
 'many small':R=>Array.from({length:6+Math.floor(R()*3)},()=>({quality:QUALS[Math.floor(R()*5)],intensity:.15+R()*.3,duration:R()*2,pace:R(),lasting:R()*.6,complexity:R()*.5})),
 'long, ongoing':R=>[{quality:R()<.5?'mixed':'unclear',intensity:.5+R()*.3,continuity:'ongoing',pace:.8,lasting:.6,complexity:.7,mid:1},{quality:'positive',intensity:.4,duration:1}],
 'joyful peaks':R=>[0,1,2,3].map(()=>({quality:R()<.75?'positive':'mixed',intensity:.5+R()*.4,duration:R()*1.5,pace:R()*.3,lasting:.4+R()*.5,complexity:R()*.6})),
 'recurring':R=>[{quality:R()<.5?'difficult':'mixed',intensity:.5+R()*.3,duration:.5+R(),pace:R()*.4,recurrence:2+Math.floor(R()*2),interval:4+R()*6,lasting:.5,complexity:.5},{quality:'positive',intensity:.4,duration:3}],
 'unexpected, layered':R=>[{quality:'unclear',intensity:.7,duration:2,pace:.05,predictability:.05,control:.1,complexity:.9},{quality:'positive',intensity:.6,duration:3,pace:.1,predictability:.1},{quality:'difficult',intensity:.5,duration:4,pace:.6}],
 'dense and complex':R=>[0,1,2,3,4].map(()=>({quality:R()<.5?'mixed':QUALS[Math.floor(R()*5)],intensity:.4+R()*.5,duration:1+R()*5,complexity:.7+R()*.3,control:R()*.5,lasting:.5+R()*.4}))};
function makePopulation(){const out=[];const keys=Object.keys(SHAPES);const archs=[...ARCH_KEYS,'hybrid','hybrid',...ARCH_KEYS.slice(0,4),'hybrid','hybrid','hybrid','hybrid'];
 for(let i=0;i<16;i++){const R=rng(hash('pop',i));const seed=hash('popseed',i)%99991,shape=keys[i%keys.length],age=Math.round(lerp(19,82,(i*7%16)/15));
  const raw=SHAPES[shape](R),evs=[];raw.forEach((x,k)=>{const on=x.early?lerp(4,12,R()):x.late?age*lerp(.75,.92,R()):x.mid?age*lerp(.35,.6,R()):lerp(3,age-1,(k+.2+R()*.6)/raw.length);
   evs.push(ev(Object.assign({label:'P'+(i+1)+'·'+(k+1),domain:DOMAINS[Math.floor(R()*7)],onset:+Math.min(age-.5,on).toFixed(1),control:R(),predictability:R(),complexity:R()*.6,lasting:R()},x,{early:undefined,late:undefined,mid:undefined})))});
  out.push({name:`Person ${String(i+1).padStart(2,'0')}`,shape,arch:archs[i],seed,age,events:evs,voice:simRecording(seed)})}return out}
let POP=null;const pop=()=>POP||(POP=makePopulation());
function popPlant(pp,dens){const{G}=makeIdentity(pp.arch,pp.seed,pp.voice,'separate',null);const Pp=build(G,pp.voice,null);genUnits(Pp,dens??.5);return{P:Pp,res:resolve(Pp,pp.events,app.mapping),age:pp.age,label:pp.name,pp}}
function conditionOf(P,res,t){const S=evalStates(P,res,t,null);const a={open:0,loss:0,dry:0,dorm:0,frag:0,droop:0,n:0};
 for(const o of P.organs){if(o.role!=='petal'&&o.role!=='ray'&&o.role!=='leaf')continue;const s=S[o.id];if(s.g<=0)continue;for(const k in a)if(k!=='n')a[k]+=s[k];a.n++}
 for(const k in a)if(k!=='n')a[k]/=Math.max(1,a.n);const grown=Object.values(res.latentBirth).filter(b=>b<=t).length;const L=[];
 if(a.dorm>.25)L.push('dormant');if(a.loss>.15)L.push('shedding');if(a.dry>.15)L.push('drying');if(a.droop>.25)L.push('bending');if(a.frag>.25)L.push('fragmented');if(a.dorm<=.25&&a.open<.6)L.push('closed');if(grown>=2)L.push('new growth ×'+grown);
 if(!L.length||(a.open>.85&&a.loss<.15&&a.dry<.15&&L.length<2))L.unshift('in bloom');return L.slice(0,3).join(' · ')}
