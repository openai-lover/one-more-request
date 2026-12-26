// Optional fixed-destination experiment. This sends NO direct echo request.
import {channel} from 'node:diagnostics_channel'
import {writeSync} from 'node:fs'
import {validPair} from '../src/transport/observer.ts'
if(process.argv.length!==3||process.argv[2]!=='--consent-ipify-tunnel-only')throw Error('Separate consent required')
const allow='https://validator.nymtech.net'
const monitored=new Set(['api.ipify.org','raw.githubusercontent.com','bsc-testnet-dataseed.bnbchain.org'])
const native=globalThis.fetch
const net={validator:0,directDataHttp:0,blocked:0}
globalThis.fetch=async(target,opts)=>{
 const url=new URL(typeof target==='string'?target:target.url??target.href)
 if(url.origin!==allow){net.blocked++;throw Error('Disallowed direct destination')}
 net.validator++
 return native(target,{...opts,redirect:'error'})
}
channel('undici:request:create').subscribe(({request})=>{
 try{if(monitored.has(new URL(request.origin).hostname))net.directDataHttp++}catch{}
})
for(const k of ['info','warn','log','error','debug','trace'])console[k]=()=>{}
const start=performance.now()
const log={start:new Date().toISOString(),scope:'Nym Node SDK, fixed public BSC and asset reads. Two tunneled ipify echoes only. No requests to an origin log collector.',net,steps:[],release:'HOLD',chainWrites:0,checked:false}
function done(){
 log.end=new Date().toISOString()
 log.elapsedMs=Math.round(performance.now()-start)
 writeSync(1,JSON.stringify(log,null,2)+'\n')
 process.exit(log.checked?0:2)
}
setTimeout(done,150000)
process.on('uncaughtException',done)
process.on('unhandledRejection',done)
try{
 const {check}=await import('../src/transport/live.ts')
 const x=await check(stage=>log.steps.push({stage,at:Math.round(performance.now()-start)}),true)
 Object.assign(log,{observation:x.observation,block:x.block,height:x.height,counts:x.counts,
  output:x.output,imageBytes:x.img.size,setupSeconds:x.setup})
 log.checked=validPair(x.observation)&&!net.directDataHttp&&!net.blocked
}catch{/* Do not export transport diagnostics or network addresses. */}
done()
