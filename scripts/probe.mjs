import { chromium } from 'playwright'
import { build, preview } from 'vite'
import { writeFileSync } from 'node:fs'
const config={build:{outDir:'.compat',rollupOptions:{input:'compatibility.html'}}};await build(config);const server=await preview({...config,preview:{host:'127.0.0.1',port:4862,strictPort:true}})
const b=await chromium.launch({channel:'chrome'}), p=await b.newPage()
const state={at:new Date(),sdk:'@nymproject/mix-fetch 3.1.2',chrome:b.version(),scope:'Independent compatibility check only. Third-party test PNG. No controlled host, echo or exit match.',events:[],blocked:[]}
p.on('console',m=>{const t=m.text();if(t.includes('Content Security Policy'))state.blocked.push(t.match(/https:\/\/[a-z0-9.-]+/i)?.[0]??'other')})
await p.exposeFunction('phase',s=>{state.events.push({s,ms:Date.now()-state.at});console.log(s)})
await p.goto('http://127.0.0.1:4862/compatibility.html')
try{await p.waitForFunction(()=>!!window.probe)
state.result=await Promise.race([p.evaluate(()=>window.probe(window.phase)),new Promise((_,rej)=>setTimeout(()=>rej(Error('timeout')),120000))])
}catch(e){state.failure=String(e).split('\n')[0].replace(/(\d{1,3}\.){3}\d{1,3}/g,'[address]').slice(0,190)}
state.elapsedMs=Date.now()-state.at
console.log(state)
writeFileSync('evidence/public/compatibility.json',JSON.stringify(state,null,2))
await b.close();server.httpServer.close();process.exit(state.failure?1:0)
