import session from '../src/transport/session.json' with {type:'json'}
import {exercise} from '../src/transport/ownership.ts'
import {writeSync} from 'node:fs'
const mode=process.argv[2]
if(!['--direct','--nym'].includes(mode))throw Error('Select a single route')
const res={utc:new Date().toISOString(),route:mode.slice(2),method:'BSC 97 eth_call, transient Beacon transfer',chainWrites:0,status:'incomplete',steps:[]}
const start=performance.now()
let id=0, get=fetch, stop, phase=''
const stage=label=>{phase=label;res.steps.push([label,Math.round(performance.now()-start)])}
const finish=()=>{res.elapsed=Math.round(performance.now()-start);writeSync(1,JSON.stringify(res,null,2)+'\n');process.exit(res.status==='checked'?0:2)}
setTimeout(finish,145000)
for(const k of ['log','debug','info','warn','error','trace'])console[k]=()=>{}
try{
 if(mode==='--nym'){
  stage('Nym setup')
  const n=await import('@nymproject/mix-fetch')
  await n.setupMixTunnel({forceTls:true})
  get=n.mixFetch;stop=n.disconnectMixTunnel
 }
 const rpc=async(method,params)=>{
  stage(method)
  const r=await get('https://bsc-testnet-dataseed.bnbchain.org/',{method:'POST',redirect:'error',headers:{'Content-Type':'application/json'},body:JSON.stringify({method,params,jsonrpc:'2.0',id:++id})})
  const x=await r.json()
  if(x.error)res.code=x.error.code
  if(!r.ok||x.id!==id||x.error||!x.result)throw Error('RPC')
  return x.result
 }
 if(await rpc('eth_chainId',[])!=='0x61')throw Error('Chain')
 const h=await rpc('eth_getFinalizedHeader',[-3])
 if(!/^0x[0-9a-f]{64}$/.test(h.hash))throw Error('Header')
 res.height=h.number;res.block=h.hash
 res.output=await rpc('eth_call',[{data:session.data},h.number])
 const run=await exercise(res.output,h.number,u=>get(u,{redirect:'error'}),stage)
 res.counts=run.counts;res.imageBytes=run.img.size
 const b=await rpc('eth_getBlockByNumber',[h.number,false])
 if(b.hash!==h.hash)throw Error('Block')
 res.repeat=b.hash
 if(stop){stage('Disconnect');await stop()}
 res.status='checked'
}catch{res.lastStage=phase}
finish()
