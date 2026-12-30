// Pekerja AI: semua hitungan di perangkat, foto tidak dikirim ke mana pun
import * as ort from 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/ort.wasm.min.mjs';
ort.env.wasm.wasmPaths='https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/';ort.env.logLevel='error';
ort.env.wasm.numThreads=self.crossOriginIsolated?Math.min(4,navigator.hardwareConcurrency||1):1;
let on='',ses=null,q=Promise.resolve();
async function pull(parts,total,tell){const B=[];let got=0,t=0;for(const u of parts){const r=await fetch(u);if(!r.ok)throw Error('model tidak ditemukan');
    const rd=r.body.getReader();for(;;){const {done,value}=await rd.read();if(done)break;B.push(value);got+=value.length;if(performance.now()-t>150){t=performance.now();tell(Math.min(.99,got/total))}}}
  const a=new Uint8Array(got);let o=0;for(const b of B){a.set(b,o);o+=b.length}return a}
const T=(d,s)=>new ort.Tensor('float32',d,s);
onmessage=e=>{const m=e.data,say=(k,v)=>postMessage({id:m.id,k,v});q=q.then(async()=>{try{
  if(on!==m.name){const s=ses;ses=null;on='';await s?.release();const a=await pull(m.parts,m.total,v=>say('dl',v));say('dl',1);ses=await ort.InferenceSession.create(a,{graphOptimizationLevel:m.opt||'all',logSeverityLevel:3});on=m.name}
  say('run');const f=Object.fromEntries(Object.entries(m.feeds).map(([k,v])=>[k,T(v.d,v.s)])),r=await ses.run(f),o=r[ses.outputNames[0]].data;for(const k in r)if(k!==ses.outputNames[0])r[k].dispose?.();
  const c=new Float32Array(o);postMessage({id:m.id,k:'ok',v:c},[c.buffer])}catch(x){ses=null;on='';postMessage({id:m.id,k:'no',v:String(x?.message||x).slice(0,200)})}})};
