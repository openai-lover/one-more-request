// The signed transactions in this process can only target the fresh local Anvil chain.
import {createServer} from 'node:http'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {setTimeout as delay} from 'node:timers/promises'
import assert from 'node:assert/strict'
import {createPublicClient,createWalletClient,http,parseEventLogs} from 'viem'
import {foundry} from 'viem/chains'
import solc from 'solc'

const metadata=readFileSync('../public/metadata.json')
const png=readFileSync('../public/probe.png')
const sha=bytes=>createHash('sha256').update(bytes).digest('hex')
const digest=sha(png)
assert.equal(digest,JSON.parse(metadata).sha256)
const uri='https://raw.githubusercontent.com/openai-lover/one-more-request/8b50823944ab1930414e3c7186984c71f8ede65f/public/metadata.json'
const compiled=JSON.parse(solc.compile(JSON.stringify({
 language:'Solidity',sources:{'Beacon.sol':{content:readFileSync('Beacon.sol','utf8')}},
 settings:{optimizer:{enabled:true,runs:200},evmVersion:'cancun',outputSelection:{'*':{'*':['abi','evm.bytecode.object']}}}
}), {import:file=>({contents:readFileSync('node_modules/'+file,'utf8')})}))
assert.deepEqual((compiled.errors||[]).filter(e=>e.severity==='error'),[])
const {abi,evm}=compiled.contracts['Beacon.sol'].Beacon
const open=async server=>{server.listen(0,'127.0.0.1');await once(server,'listening');return server.address().port}
const tmp=createServer()
const port=await open(tmp)
await new Promise(resolve=>tmp.close(resolve))
const counts={metadata:0,image:0}
const mirror=createServer((req,res)=>{
 if(req.method!=='GET'||!['/metadata.json','/probe.png'].includes(req.url)){res.writeHead(404).end();return}
 const json=req.url==='/metadata.json'
 counts[json?'metadata':'image']++
 res.writeHead(200,{'Cache-Control':'no-store','Content-Type':json?'application/json':'image/png'}).end(json?metadata:png)
})
const origin='http://127.0.0.1:'+await open(mirror)
const child=spawn('./node_modules/.bin/anvil',['--silent','--host','127.0.0.1','--port',String(port),'--chain-id','31337','--hardfork','cancun','--accounts','5'],{stdio:'ignore'})
try{
 const settings={chain:foundry,transport:http('http://127.0.0.1:'+port,{retryCount:0}),cacheTime:0,pollingInterval:20}
 const rpc=createPublicClient(settings), wallet=createWalletClient(settings)
 for(let i=0;i<50;i++){
  if(await rpc.getChainId().catch(()=>0))break
  await delay(100)
 }
 assert.equal(await rpc.getChainId(),31337)
 assert.match(await rpc.request({method:'web3_clientVersion'}),/anvil/i)
 const [deployer,controlA,controlB,owner,newOwner]=await wallet.getAddresses()
 const deployHash=await wallet.deployContract({abi,account:deployer,bytecode:'0x'+evm.bytecode.object,args:[[controlA,controlB,owner],['https://direct.invalid/metadata.json','https://proxy.invalid/metadata.json',uri],'0x'+digest]})
 const deployed=await rpc.waitForTransactionReceipt({hash:deployHash})
 assert.equal(deployed.status,'success')
 const address=deployed.contractAddress, tokenId=103n
 let cached=null
 async function inspect(viewer,blockNumber){
  const t=performance.now()
  const block=await rpc.getBlock({blockNumber})
  const before={...counts}
  const read=functionName=>rpc.readContract({abi,address,functionName,args:[tokenId],blockNumber})
  const observed=await read('ownerOf')
  const visible=viewer.toLowerCase()===observed.toLowerCase()
  cached=null
  if(visible){
   const [document,expected]=await Promise.all([read('tokenURI'),read('imageDigest')])
   assert.equal(document,uri)
   const response=await fetch(origin+'/metadata.json',{redirect:'error'})
   assert.equal(response.status,200)
   const json=await response.json()
   assert.equal(json.image,'probe.png')
   const image=await fetch(origin+'/probe.png',{redirect:'error'})
   assert.equal(image.headers.get('content-type'),'image/png')
   const data=Buffer.from(await image.arrayBuffer())
   assert.equal(data.subarray(0,8).toString('hex'),'89504e470d0a1a0a')
   assert.equal(json.sha256,sha(data))
   assert.equal(expected,'0x'+sha(data))
   cached=data
  }
  const stable=(await rpc.getBlock({blockNumber})).hash===block.hash
  assert(stable)
  return {blockNumber:Number(blockNumber),blockHash:block.hash,stable,viewer,owner:observed,visible,metadataRequests:counts.metadata-before.metadata,imageRequests:counts.image-before.image,renderableBytes:cached?.length??0,inspectionMs:+(performance.now()-t).toFixed(1)}
 }
 const before=await inspect(owner,deployed.blockNumber)
 const tx=await wallet.writeContract({abi,address,account:owner,functionName:'transferFrom',args:[owner,newOwner,tokenId]})
 const moved=await rpc.waitForTransactionReceipt({hash:tx})
 assert.equal(moved.status,'success')
 assert(moved.blockNumber>deployed.blockNumber)
 const events=parseEventLogs({abi,eventName:'Transfer',logs:moved.logs.filter(l=>l.address.toLowerCase()===address.toLowerCase())})
 assert.equal(events.length,1)
 const args=events[0].args
 assert.equal(args.from.toLowerCase(),owner.toLowerCase())
 assert.equal(args.to.toLowerCase(),newOwner.toLowerCase())
 assert.equal(args.tokenId,tokenId)
 const after=await inspect(owner,moved.blockNumber)
 const control=await inspect(newOwner,moved.blockNumber)
 assert.deepEqual([before,after,control].map(x=>[x.visible,x.metadataRequests,x.imageRequests]),[[true,1,1],[false,0,0],[true,1,1]])
 assert.equal(after.renderableBytes,0)
 const summary={observedAt:new Date().toISOString(),environment:'Local Anvil EVM with loopback HTTP mirror',chainId:31337,local:true,bscFinality:false,nymRouted:false,contract:address,tokenId:Number(tokenId),owner,newOwner,tokenURI:uri,sha256:digest,H1:before.blockNumber,H2:after.blockNumber,deployHash,transferHash:tx,transferEvent:args,before,after,newOwnerControl:control,limits:'Locally mined blocks. No BSC finality, Nym routing, remote origin, public receipt or browser blob retention tested.'}
 const result=JSON.stringify(summary,(_,v)=>typeof v==='bigint'?String(v):v,2)
 writeFileSync('local.json',result+'\n')
 console.log(result)
}finally{
 child.kill('SIGTERM')
 mirror.closeAllConnections()
 mirror.close()
}
