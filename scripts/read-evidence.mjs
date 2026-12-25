// Offline checks by default. The explicit online mode reads only fixed public testnet and fixture targets.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {build} from 'vite'
import {nodeRecord} from './node-record.mjs'
import {assess} from '../evidence/lifecycle/verify.mjs'
import {validate} from '../src/transport/png.ts'

const root=fileURLToPath(new URL('../',import.meta.url))
const path=name=>resolve(root,name)
const read=name=>readFileSync(path(name))
const json=name=>JSON.parse(read(name))
const sha=x=>createHash('sha256').update(x).digest('hex')
const commit='8b50823944ab1930414e3c7186984c71f8ede65f'
const base='https://raw.githubusercontent.com/openai-lover/one-more-request/'+commit+'/public/'
const nodes=['https://bsc-testnet-dataseed.bnbchain.org/','https://bsc-testnet-rpc.publicnode.com/']
const recordFiles=['compatibility','deployed','deployed-recheck','deployed-final'].map(f=>'evidence/public/'+f+'.json')
const records=()=>recordFiles.map(json)
const roles=['compatibility','first deployed read','final deployed read']
const stages=['RPC','metadata','PNG']
const reportedHeights=[150518540,150521052,150521791]

// Bind only a hash that the original run retained. A height alone is a different claim.
export function targets(saved){
 const [pilot,first,failed,last]=saved
 assert.equal(pilot.sdk,'@nymproject/mix-fetch 3.1.2')
 assert.equal(pilot.result.network,'0x61')
 assert.match(pilot.result.hash,/^0x[0-9a-f]{64}$/)
 assert.equal(failed.state,'inconclusive')
 assert.equal(failed.png,0)
 const requests=[{height:Number(pilot.result.height),hash:pilot.result.hash,at:pilot.at,elapsed:pilot.elapsedMs}]
 for(const item of [first,last]){
  assert.equal(item.state,'read completed')
  assert.equal(item.png,1)
  const match=/Block (\d+) · .* PNG verified\./.exec(item.text)
  assert(match)
  requests.push({height:Number(match[1]),at:item.time,elapsed:item.elapsedMs})
 }
 assert.deepEqual(requests.map(r=>r.height),reportedHeights)
 return requests
}

export function compareHeaders(saved,replies){
 const expected=targets(saved)
 assert.equal(replies.length,nodes.length)
 for(const [i,r] of replies.entries()){
  assert.equal(r.node,nodes[i])
  assert.equal(r.chain,97)
  assert.equal(r.blocks.length,expected.length)
  assert(Number.isSafeInteger(r.finalized)&&r.finalized>=expected.at(-1).height)
 }
 return expected.map(({height,hash,at,elapsed},i)=>{
  const block=replies[0].blocks[i]
  assert.deepEqual(block,replies[1].blocks[i])
  assert.equal(block.height,height)
  assert.match(block.hash,/^0x[0-9a-f]{64}$/)
  assert(Number.isSafeInteger(block.timestamp)&&block.timestamp>0)
  const stamp=block.timestamp*1000
  // The provider's block timestamp can predate the observation, but cannot follow its end.
  assert(stamp<=Date.parse(at)+elapsed)
  if(hash)assert.equal(block.hash,hash)
  return {source:roles[i],height,hash:block.hash,blockUtc:new Date(stamp).toISOString(),
   originalHash:hash?'matched':'not retained',currentProviders:'agree'}
 })
}

export function verifyTimings(csv,summary){
 const [header,...lines]=csv.trim().split('\n')
 assert.equal(header,'pair,first,route,stage,result,ms,utc,roundMs')
 assert.equal(lines.length,180)
 const values={}
 const stats=a=>{
  assert.equal(a.length,30)
  a.sort((a,b)=>a-b)
  return {attempted:30,ok:30,missing:0,median:(a[14]+a[15])/2,p95:a[28]}
 }
 let prev=0
 for(let i=0;i<lines.length;i+=3){
  const group=lines.slice(i,i+3).map(s=>s.split(','))
  const index=Math.floor(i/6)+1
  const order=index%2?['Nym','Direct']:['Direct','Nym']
  const route=order[(i/3)%2]
  const times=values[route]??={RPC:[],metadata:[],PNG:[],batch:[]}
  for(const [j,row] of group.entries()){
   assert.equal(row.length,8)
   assert.deepEqual(row.slice(0,5),[String(index),order[0],route,stages[j],'success'])
   assert.match(row[5],/^\d+$/)
   assert.match(row[7],/^\d+$/)
   assert.equal(row[7],group[0][7])
   assert(Date.parse(row[6])>=prev)
   prev=Date.parse(row[6])
   times[stages[j]].push(Number(row[5]))
  }
  times.batch.push(Number(group[0][7]))
 }
 for(const route of ['Nym','Direct'])for(const stage of [...stages,'batch']){
  assert.deepEqual(stats(values[route][stage]),summary[route][stage])
 }
 return {pairs:30,rows:180,nymReads:90,directReads:90,summary:'all eight timing groups match'}
}

async function bundle(config){
 const result=await build({configFile:false,logLevel:'silent',publicDir:false,...config,build:{...config.build,write:false}})
 const scripts=result.output.filter(f=>f.type==='chunk')
 assert.equal(scripts.length,1)
 return sha(scripts[0].code)
}

export async function rebuild(){
 const lab=json('evidence/public/lab.json')
 const report=json('evidence/lifecycle/result.json')
 const sdk='node_modules/@nymproject/mix-fetch/dist/index.js'
 const validator='src/transport/png.ts'
 const client='evidence/lifecycle/client.js'
 const locked=json('package-lock.json').packages
 for(const [name,version] of [['mix-fetch',report.sdk],['mix-tunnel',report.tunnel]]){
  const dir='node_modules/@nymproject/'+name
  assert.equal(json(dir+'/package.json').version,version)
  assert.equal(locked[dir].version,version)
 }
 const config=json('vercel.json').headers.find(h=>h.source==='/(.*)')
 const headers=Object.fromEntries(config.headers.map(h=>[h.key,h.value]))
 const files={
  sdkEntry:sha(read(sdk)),pngValidator:sha(read(validator)),labClient:sha(read(client)),
  headers:sha(JSON.stringify(headers)),
  bundle:await bundle({root:path('evidence/lifecycle'),resolve:{alias:{'@nymproject/mix-fetch':path(sdk),'@app/png':path(validator)}}})
 }
 assert.deepEqual(files,report.hashes)
 assert.equal(assess(report,files.labClient).status,'verified')
 assert.equal(report.assetCommit,commit)
 assert.equal(report.release,'HOLD')
 assert.equal(report.directBrowserFallbackObserved,false)
 const measured=await bundle({root,build:{rollupOptions:{input:path('lab.html')}}})
 assert.equal(measured,lab.hash)
 assert.equal(lab.first.result,'success')
 const timings=verifyTimings(read('evidence/timing.csv').toString(),json('evidence/run.json'))
 const meta=read('public/metadata.json'),img=read('public/probe.png')
 const parsed=JSON.parse(meta)
 assert.equal(parsed.sha256,sha(img))
 assert.equal(parsed.image,'probe.png')
 assert.equal(report.steps[2].bytes,meta.length)
 assert(read(client).includes(sha(meta)))
 for(const file of [client,'scripts/lab.ts','src/transport/live.ts']){
  assert(read(file).includes(base))
  assert(read(file).includes(sha(img)))
 }
 const tracked=[...recordFiles,'evidence/lifecycle/result.json','evidence/public/lab.json','evidence/timing.csv','evidence/run.json']
 return {sdk:report.sdk,tunnel:report.tunnel,measurementBundle:measured,lifecycle:files,timings,
  assetCommit:commit,metadataSha256:sha(meta),pngSha256:sha(img),
  records:Object.fromEntries(tracked.map(f=>[f,sha(read(f))]))}
}

async function get(url,options={}){
 const response=await fetch(url,{...options,redirect:'error',credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',signal:AbortSignal.timeout(15000)})
 assert.equal(response.status,200)
 return response
}

async function reader(node){
 let id=0
 async function rpc(method,params){
  const r=await get(node,{method:'POST',headers:{'content-type':'application/json'},
   body:JSON.stringify({method,params,jsonrpc:'2.0',id:++id})})
  const x=await r.json()
  assert(x.jsonrpc==='2.0'&&x.id===id&&!x.error&&x.result!=null)
  return x.result
 }
 const chain=Number(await rpc('eth_chainId',[]))
 assert.equal(chain,97)
 const block=tag=>rpc('eth_getBlockByNumber',[tag,false])
 const finalized=Number((await block('finalized')).number)
 const blocks=[]
 for(const height of reportedHeights){
  const b=await block('0x'+height.toString(16))
  blocks.push({height:Number(b.number),hash:b.hash,timestamp:Number(b.timestamp)})
 }
 return {node,chain,finalized,blocks}
}

async function online(local){
 const started=performance.now(),observedAt=new Date().toISOString()
 const responses=[]
 for(const node of nodes)responses.push(await reader(node))
 const blocks=compareHeaders(records(),responses)
 const metadata=Buffer.from(await (await get(base+'metadata.json')).arrayBuffer())
 assert.equal(sha(metadata),local.metadataSha256)
 const png=await validate(await get(base+'probe.png'),local.pngSha256)
 assert.equal(png.size,read('public/probe.png').length)
 return {observedAt,chain:97,providers:responses.map(({node,finalized})=>({node,finalized})),blocks,
  fixture:{metadataBytes:metadata.length,pngBytes:png.size,matched:true},ms:performance.now()-started}
}

export function verifySaved(saved,local){
 assert.equal(saved.release,'HOLD')
 assert.deepEqual(saved.local,local)
 const observation=saved.direct
 assert.equal(observation.chain,97)
 assert(Number.isFinite(Date.parse(observation.observedAt))&&Number.isFinite(observation.ms)&&observation.ms>0)
 assert.deepEqual(observation.fixture,{metadataBytes:read('public/metadata.json').length,pngBytes:read('public/probe.png').length,matched:true})
 const expected=targets(records())
 assert.equal(observation.blocks.length,expected.length)
 for(const [i,item] of observation.blocks.entries()){
  assert.equal(item.source,roles[i])
  assert.equal(item.height,expected[i].height)
  assert.equal(item.originalHash,i===0?'matched':'not retained')
  assert.equal(item.currentProviders,'agree')
  assert.match(item.hash,/^0x[0-9a-f]{64}$/)
  assert(Date.parse(item.blockUtc)<=Date.parse(expected[i].at)+expected[i].elapsed)
  if(i===0)assert.equal(item.hash,expected[i].hash)
 }
 assert.deepEqual(observation.providers.map(p=>p.node),nodes)
 for(const p of observation.providers)assert(p.finalized>=expected.at(-1).height)
}

if(import.meta.url===pathToFileURL(resolve(process.argv[1]||'.')).href){
 try{
  const local=await rebuild()
  if(process.argv.length===3&&process.argv[2]==='--online'){
   const direct=await online(local)
   console.log(JSON.stringify({release:'HOLD',local,direct,
    scope:'Direct Node reads. One stored Nym hash can be compared. Two display heights have no original hash. No new mixnet session, IP echo, path attribution or ownership proof.'},null,2))
  }else{
   assert.equal(process.argv.length,2)
   verifySaved(json('evidence/public/read-check.json'),local)
   assert.equal(nodeRecord(json('evidence/public/node-tunnel.json'),read('evidence/public/read-check.json')),'consistent')
   console.log(JSON.stringify({status:'consistent',release:'HOLD',scope:'Local rebuild, timing and saved Node and browser observation consistency only. No network check.'}))
  }
 }catch(e){
  console.error(JSON.stringify({status:'inconclusive',release:'HOLD',reason:e instanceof assert.AssertionError?'evidence mismatch':'read or build unavailable'}))
  process.exitCode=1
 }
}
