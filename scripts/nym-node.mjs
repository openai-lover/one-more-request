// Optional isolated process. Fixed public reads only. No echo, wallet, browser, log export or direct data retry.
import assert from 'node:assert/strict'
import {channel} from 'node:diagnostics_channel'
import {readFileSync,writeSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {setTimeout as sleep} from 'node:timers/promises'
import {validate} from '../src/transport/png.ts'
if(process.argv.length!==3||process.argv[2]!=='--live')throw Error('Use --live only to request a fresh Nym tunnel')
const hash=b=>createHash('sha256').update(b).digest('hex')
const input=readFileSync(new URL('../evidence/public/read-check.json',import.meta.url))
const control=JSON.parse(input),expected=control.direct.blocks[0]
assert.equal(expected.originalHash,'matched')
assert.equal(expected.height,150518540)
const data='https://bsc-testnet-dataseed.bnbchain.org/'
const alternate='https://bsc-testnet-rpc.publicnode.com/'
const raw='https://raw.githubusercontent.com/openai-lover/one-more-request/8b50823944ab1930414e3c7186984c71f8ede65f/public/'
const destinations=new Set([data,alternate,raw].map(x=>new URL(x).hostname))
const monitor={sentinels:0,bootstrap:0,blockedFetch:0,directDataHttp:0,secureSockets:0,afterDisconnectSockets:0}
const original=globalThis.fetch
const nativeWebSocket=globalThis.WebSocket
let ended=false
// Only the SDK topology service may use outer fetch. Both self-tests stop before the network.
globalThis.fetch=async(resource,options)=>{
 const url=new URL(typeof resource==='string'?resource:resource.url??resource.href)
 if(url.hostname==='control.invalid'){monitor.sentinels++;throw Error('sentinel')}
 if(url.origin!=='https://validator.nymtech.net'){
  monitor.blockedFetch++
  throw Error('unapproved direct target')
 }
 monitor.bootstrap++
 return original(resource,{...options,redirect:'error'})
}
channel('undici:request:create').subscribe(({request})=>{
 try{if(destinations.has(new URL(request.origin).hostname))monitor.directDataHttp++}catch{}
})
globalThis.WebSocket=class extends nativeWebSocket{
 constructor(url,...rest){
  if(new URL(url).protocol!=='wss:')throw Error('TLS required')
  monitor.secureSockets++
  if(ended)monitor.afterDisconnectSockets++
  super(url,...rest)
 }
}
for(const key of ['debug','log','info','warn','error','trace'])console[key]=()=>{}
const report={startedAt:new Date().toISOString(),runtime:process.version,referenceSha256:hash(input),release:'HOLD',
 scope:'Isolated Node SDK observation. A fresh public endpoint is attempted only after disconnect. No independent origin, exit attribution, browser or ownership evidence.',
 monitor,steps:[]}
const begin=performance.now()
let stage='import',close
function finish(code){
 report.ms=Math.round(performance.now()-begin)
 report.finishedAt=new Date().toISOString()
 if(monitor.blockedFetch||monitor.directDataHttp){report.release='BLOCK';code=1}
 writeSync(1,JSON.stringify(report,null,2)+'\n')
 process.exit(code)
}
setTimeout(()=>{report.incomplete=stage;finish(2)},105000)
async function step(name,fn){
 stage=name
 const start=performance.now()
 const result=await fn()
 report.steps.push({name,ms:Math.round(performance.now()-start),...result})
}
try{
 await assert.rejects(fetch('https://control.invalid/before'),/sentinel/)
 const {mixFetch,setupMixTunnel,getTunnelState,disconnectMixTunnel}=await import('@nymproject/mix-fetch')
 const state=async()=> (await getTunnelState()).state
 close=disconnectMixTunnel
 await step('setup',async()=>{
  await setupMixTunnel({forceTls:true})
  assert.equal(await state(),'ready')
  return {state:'ready'}
 })
 let id=0
 async function rpc(host,method,params){
  const res=await mixFetch(host,{method:'POST',headers:{'Content-Type':'application/json'},redirect:'error',
   body:JSON.stringify({method,params,id:++id,jsonrpc:'2.0'})})
  const reply=await res.json()
  assert(res.ok&&reply.id===id&&reply.jsonrpc==='2.0'&&!reply.error&&reply.result!=null)
  return reply.result
 }
 await step('chain',async()=>{
  assert.equal(await rpc(data,'eth_chainId',[]),'0x61')
  return {chain:97}
 })
 async function checkHeader(){
  const b=await rpc(data,'eth_getBlockByNumber',['0x'+expected.height.toString(16),false])
  assert.equal(Number(b.number),expected.height)
  assert.equal(b.hash,expected.hash)
  return {height:expected.height,hash:b.hash}
 }
 await step('header',checkHeader)
 await step('metadata',async()=>{
  const res=await mixFetch(raw+'metadata.json',{redirect:'error'})
  const body=Buffer.from(await res.arrayBuffer())
  assert(res.ok&&res.bodyUsed&&!res.redirected)
  assert.equal(hash(body),control.local.metadataSha256)
  assert.equal(JSON.parse(body).sha256,control.local.pngSha256)
  return {bytes:body.length,sha256:hash(body)}
 })
 await step('png',async()=>{
  const blob=await validate(await mixFetch(raw+'probe.png',{redirect:'error'}),control.local.pngSha256)
  return {bytes:blob.size,sha256:hash(Buffer.from(await blob.arrayBuffer()))}
 })
 await step('header-repeat',checkHeader)
 await step('disconnect',async()=>{
  await disconnectMixTunnel()
  ended=true
  assert.equal(await state(),'shutdown')
  return {state:'shutdown'}
 })
 await step('fresh-host',async()=>{
  // Reject only a closed transport. Any HTTP result or unrelated error is inconclusive.
  let rejected=false
  try{
   const r=await mixFetch(alternate,{method:'POST',redirect:'error',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({id:++id,method:'eth_chainId',params:[],jsonrpc:'2.0'})})
   await r.arrayBuffer()
  }catch(e){rejected=/shut.?down|closed|disconnected|torn down/i.test(String(e))}
  assert.equal(rejected,true)
  assert.equal(await state(),'shutdown')
  return {state:'shutdown',response:false,category:'closed transport'}
 })
 await sleep(5000)
 await assert.rejects(fetch('https://control.invalid/after'),/sentinel/)
 assert(monitor.sentinels===2&&monitor.bootstrap>0&&monitor.secureSockets>0&&monitor.afterDisconnectSockets===0)
 report.windowMs=5000
 finish(0)
}catch{
 report.incomplete=stage
 if(!ended&&close)try{await close()}catch{}
 finish(2)
}
