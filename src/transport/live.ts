import {setupMixTunnel,mixFetch,disconnectMixTunnel} from '@nymproject/mix-fetch'
import {validate} from './png'
const base='https://raw.githubusercontent.com/openai-lover/one-more-request/8b50823944ab1930414e3c7186984c71f8ede65f/public/'
const rpc='https://bsc-testnet-dataseed.bnbchain.org/'
const sha='6f5750628a82b5ccabae8a8de882c365425f9f2358912fdd98bd934d27da0f28'
let startup:Promise<void>|undefined,used=false
export async function check(report:(s:string)=>void){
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
 report('Fetching the pinned test metadata and PNG…')
 const r=await mixFetch(base+'metadata.json',{redirect:'error'}),m=await r.json()
 if(!r.ok||m.sha256!==sha||m.image!=='probe.png')throw Error('Metadata mismatch.')
 const img=await validate(await mixFetch(base+'probe.png',{redirect:'error'}),sha)
 report('Checking the pinned block again…')
 if((await query('eth_getBlockByNumber',[h.number,false])).hash!==h.hash)throw Error('Block changed.')
 return {img,height:BigInt(h.number).toString(),setup:setup.toFixed(1),total:((performance.now()-started)/1000).toFixed(1)}
 }finally{await disconnectMixTunnel()}
}
