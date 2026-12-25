// Isolated measurement only. Both network sources are visible to the same third party.
import {compareExitInMemory,canonical} from './exit.mjs'
import {writeFileSync,mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {build,preview} from 'vite'
import {chromium} from 'playwright'
if(process.argv[2]!=='--consent-ipify-both')throw Error('Separate opt-in needed')
const config={configFile:false,build:{outDir:mkdtempSync(tmpdir()+'/comparison-'),rollupOptions:{input:'echo.html'}},preview:{host:'127.0.0.1',port:4989,strictPort:true}}
await build(config)
const s=await preview(config),b=await chromium.launch({channel:'chrome'}),p=await b.newPage(),c=await b.newPage()
const log={scope:'Isolated Chrome experiment, independent of the latency run',service:'https://api.ipify.org',topology:'https://validator.nymtech.net/api/v1/unstable/nym-nodes/skimmed/exit-gateways/all',utc:new Date(),result:'inconclusive',matched:null,directAttempts:0,tunneledEchoAttempts:0}
try{
 await p.goto('http://127.0.0.1:4989/echo.html')
 await p.waitForFunction(()=>!!window.echo)
 const t=Date.now()
 await Promise.race([p.evaluate(()=>window.init()),new Promise((_,rej)=>setTimeout(()=>rej(Error()),100000))])
 log.setupMs=Date.now()-t
 log.directAttempts++
 const direct=canonical(await c.evaluate(async()=>{const r=await fetch('https://api.ipify.org',{redirect:'error',credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(12000)});return r.ok?await r.text():''}))
 if(!direct)throw Error()
 log.tunneledEchoAttempts++
 const candidate=canonical(await p.evaluate(()=>window.echo())),at=Date.now()
 if(!candidate)throw Error()
 log.different=direct!==candidate;log.comparedAt=new Date(at)
 const data=await (await fetch(log.topology,{signal:AbortSignal.timeout(15000)})).json()
 Object.assign(log,compareExitInMemory(candidate,data,at))
 if(!log.different)log.result='inconclusive'
 await p.evaluate(()=>window.stopTunnel())
}catch{log.failure='One or more checks did not complete'}
await b.close();s.httpServer.close()
writeFileSync('evidence/public/exit.json',JSON.stringify(log,null,2))
console.log(log);process.exit(0)
