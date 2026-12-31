// quick DSP check: every sound effect is finite, audible, not clipping, and every mood renders without throwing
const fs=require('fs');
const src=fs.readFileSync(''+require('path').join(__dirname,'../../studio/static/studio/js/engine/audio.js')+'','utf8');
const rng=(s)=>()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};
const hash=(x)=>{let h=2166136261;for(const c of String(x)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0};
let calls=0;
const param=()=>({value:0,setValueAtTime(){calls++},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}});
const node=()=>({connect(){},start(){calls++},stop(){},gain:param(),frequency:param(),detune:param(),Q:param(),type:'',buffer:null});
class Off{constructor(c,l,sr){this.destination=node();this.sampleRate=sr}
 createGain=node;createOscillator=node;createBiquadFilter=node;createBufferSource=node;
 createBuffer(c,n,sr){const ch=new Float32Array(n);return{length:n,duration:n/sr,sampleRate:sr,getChannelData:()=>ch,copyToChannel(d){ch.set(d)}}}
 async startRendering(){return this.createBuffer(2,10,44100)}}
global.window={OfflineAudioContext:Off};
const NS={clamp:(v,a,b)=>Math.min(b,Math.max(a,v)),N:(fa,ku,en)=>({fa,ku,en}),rng,hash};
window.NS=NS;
new Function('window',src)(window);
const A=NS.audio;let bad=0;
for(const k of Object.keys(A.SFX)){
  const b=A.sfx(k),d=b.getChannelData(0);let pk=0,rms=0,nan=0;
  for(const v of d){if(!Number.isFinite(v))nan++;pk=Math.max(pk,Math.abs(v));rms+=v*v}
  rms=Math.sqrt(rms/d.length);
  const ok=nan===0&&pk>0.15&&pk<=1&&rms>0.005;
  if(!ok)bad++;
  console.log((ok?'ok  ':'FAIL'),k.padEnd(9),'dur',(d.length/44100).toFixed(2),'peak',pk.toFixed(2),'rms',rms.toFixed(3));
}
(async()=>{
 for(const m of Object.keys(A.MOODS)){ if(m==='none')continue; const before=calls; try{await A.music(m);console.log('mood ok',m.padEnd(9),'nodes',calls-before)}catch(e){bad++;console.log('mood FAIL',m,e.message)} }
 console.log(bad?('FAILED '+bad):'ALL PASS');process.exit(bad?1:0);
})();
