import {setupMixTunnel,mixFetch,disconnectMixTunnel} from '@nymproject/mix-fetch'
import {exercise} from './ownership.ts'
import session from './session.json' with {type:'json'}
import {observers} from './observer.ts'
const rpc='https://bsc-testnet-dataseed.bnbchain.org/'
let startup:Promise<void>|undefined,used=false
export async function check(report:(s:string)=>void,compareEgress=false){
 if(used)throw Error('Reload before opening a new tunnel.')
 used=true
 const started=performance.now()
 report('Opening a Nym tunnel…')
 await (startup??=setupMixTunnel({forceTls:true}))
 const setup=(performance.now()-started)/1000
 let seq=0
 async function query(method:string,params:unknown[]){
 const id=++seq,r=await mixFetch(rpc,{method:'POST',headers:{'Content-Type':'application/json'},redirect:'error',body:JSON.stringify({method,params,id,jsonrpc:'2.0'})})
 const x=await r.json()
 if(!r.ok||x.id!==id||x.jsonrpc!=='2.0'||x.error||x.result==null)throw Error('RPC response unavailable.')
 return x.result
 }
 try{
 report('Checking the finalized BSC testnet block…')
 if(await query('eth_chainId',[])!=='0x61')throw Error('Unexpected chain.')
 const h=await query('eth_getFinalizedHeader',[-3])
 if(!/^0x[0-9a-f]+$/i.test(h.number)||!/^0x[0-9a-f]{64}$/i.test(h.hash))throw Error('Incomplete header.')
 report('Running Beacon #103 on BSC testnet · read only…')
 const abi=await query('eth_call',[{data:session.data},h.number])
 const monitor=compareEgress?observers():undefined
 const echo=(url:string)=>mixFetch(url,{redirect:'error'})
 if(monitor){report('Checking the first tunneled echo…');await monitor.sample(echo)}
 const {img,counts}=await exercise(abi,h.number,url=>mixFetch(url,{redirect:'error'}),report)
 if(monitor)report('Checking the second tunneled echo…')
 const observation=await monitor?.sample(echo)
 report('Checking the pinned block again…')
 if((await query('eth_getBlockByNumber',[h.number,false])).hash!==h.hash)throw Error('Block changed.')
 return {img,counts,observation,block:h.hash,output:abi,height:BigInt(h.number).toString(),setup:setup.toFixed(1),total:((performance.now()-started)/1000).toFixed(1)}
 }finally{await disconnectMixTunnel()}
}
