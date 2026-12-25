import {setupMixTunnel,mixFetch,disconnectMixTunnel} from '@nymproject/mix-fetch'
import { validate } from '../src/transport/png'
const metadata={"name":"Beacon test card","image":"probe.png","sha256":"6f5750628a82b5ccabae8a8de882c365425f9f2358912fdd98bd934d27da0f28"}
const base='https://raw.githubusercontent.com/openai-lover/one-more-request/8b50823944ab1930414e3c7186984c71f8ede65f/public/'
const rpc='https://bsc-testnet-dataseed.bnbchain.org/'
let last:Promise<unknown>|undefined
async function one(route:string,stage:string){
 const send=route==='Nym'?mixFetch:fetch
 const u=stage==='RPC'?rpc:base+(stage==='PNG'?'probe.png':'metadata.json')
 const r=await send(u,{redirect:'error',credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',headers:stage==='RPC'?{'Content-Type':'application/json'}:{},...stage==='RPC'?{method:'POST',body:JSON.stringify({jsonrpc:'2.0',id:1,method:'eth_chainId',params:[]})}:{}})
 if(!r.ok)throw Error('http '+r.status)
 if(stage==='PNG')return validate(r,metadata.sha256)
 const v=await r.json()
 if(stage==='RPC'?v.id!==1||v.result!=='0x61'||v.jsonrpc!=='2.0':v.image!==metadata.image||v.sha256!==metadata.sha256) throw Error('invalid payload')
}
async function trial(route:string,stage:string){
 const t=performance.now()
 const op=()=>stage==='setup'?setupMixTunnel({forceTls:true}):stage==='stop'?disconnectMixTunnel():one(route,stage)
 const active=last=op()
 let result='success'
 try{await Promise.race([active,new Promise((_,reject)=>setTimeout(()=>reject(Error('timeout')),90000))])}catch(e){result=String(e).includes('timeout')?'timeout':String(e).includes('invalid')?'invalid':'failed'}
 return {route,stage,result,ms:Math.round(performance.now()-t)}
}
Object.assign(window,{trial})
