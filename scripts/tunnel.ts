import { setupMixTunnel, mixFetch, disconnectMixTunnel } from '@nymproject/mix-fetch'
let init:Promise<void> | undefined, stopped=false, busy=0
export function ready() {
  if(stopped) throw Error('Reload to open a fresh tunnel')
  return init ??= setupMixTunnel({forceTls:true})
}
export async function stop(){
  if(busy) throw Error('Request still running')
  stopped=true
  await disconnectMixTunnel()
}
const rpc='https://bsc-testnet-dataseed.bnbchain.org/'
export async function send(url:string,body?:string) {
  if(![rpc,'https://httpbin.org/image/png'].includes(url)) throw Error('Destination not configured')
  await ready()
  if(stopped) throw Error('Disconnected')
  busy++
  try{
    const r=await mixFetch(url,{redirect:'error',...body?{method:'POST',headers:{'Content-Type':'application/json'},body}:{}})
    if(r.status!==200 || r.redirected) throw Error('Unexpected HTTP response')
    return r
  }finally{busy--}
}
let seq=0
export async function read(method:string,params:unknown[]){
 if(!['eth_chainId','eth_getFinalizedHeader','eth_getBlockByNumber','eth_call'].includes(method)) throw Error('Unsupported method')
 const id=++seq, r=await send(rpc,JSON.stringify({jsonrpc:'2.0',id,method,params})), x=await r.json()
 if(x.id!==id||x.jsonrpc!=='2.0'||x.error||x.result==null)throw Error('RPC result unavailable')
 return x.result
}
export async function probe(update:(s:string)=>void){
 const t=performance.now(), ms=()=>Math.round(performance.now()-t)
 update('Starting tunnel')
 await ready()
 const setupMs=ms()
 update('Tunnel ready. Checking public test PNG.')
 const r=await send('https://httpbin.org/image/png'), b=new Uint8Array(await r.arrayBuffer())
 if(r.headers.get('content-type')?.split(';')[0]!=='image/png'||b.length>200000||b.length<24||b.slice(0,8).join()!=='137,80,78,71,13,10,26,10')throw Error('Invalid test PNG')
 const sha256=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),a=>a.toString(16).padStart(2,'0')).join('')
 const pngMs=ms()-setupMs
 update('PNG received. Checking testnet.')
 const network=await read('eth_chainId',[])
 if(network!=='0x61') throw Error('Unexpected network')
 const block=await read('eth_getFinalizedHeader',[-3])
 return {setupMs,pngMs,bytes:b.length,sha256,network,height:block.number,hash:block.hash,totalMs:ms()}
}
