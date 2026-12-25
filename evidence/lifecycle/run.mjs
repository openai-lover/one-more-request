import {createServer} from 'node:http'
import {readFileSync,writeFileSync,existsSync,readdirSync,mkdtempSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {resolve,join} from 'node:path'
import {setTimeout as delay} from 'node:timers/promises'
const root=fileURLToPath(new URL('.',import.meta.url))
const app=resolve(root,process.argv[2]||'../..')
const pkg=n=>JSON.parse(readFileSync(join(app,'node_modules',n,'package.json')))
const {build}=await import(pathToFileURL(join(app,'node_modules/vite/dist/node/index.js')))
const {chromium}=await import(pathToFileURL(join(app,'node_modules/playwright/index.mjs')))
const sha=data=>createHash('sha256').update(data).digest('hex')
const outDir=mkdtempSync(join(root,'build-'))
const headers=Object.fromEntries(JSON.parse(readFileSync(join(app,'vercel.json'))).headers.find(h=>h.source==='/(.*)').headers.map(h=>[h.key,h.value]))
const sdk=join(app,'node_modules/@nymproject/mix-fetch/dist/index.js')
const validator=join(app,'src/transport/png.ts')
const config={root,configFile:false,publicDir:false,cacheDir:join(outDir,'.vite'),logLevel:'silent',resolve:{alias:{'@nymproject/mix-fetch':sdk,'@app/png':validator}},build:{outDir,write:true,emptyOutDir:false}}
await build(config)
const bundle=readdirSync(join(outDir,'assets')).find(f=>f.endsWith('.js'))
const hashFile=f=>sha(readFileSync(f))
const report={scope:'Isolated Chrome lifecycle, local lab document. Different asset after disconnect. No echo or RPC.',release:'HOLD',recordedAt:new Date().toISOString(),sdk:pkg('@nymproject/mix-fetch').version,tunnel:pkg('@nymproject/mix-tunnel').version,assetCommit:'8b50823944ab1930414e3c7186984c71f8ede65f',hashes:{bundle:hashFile(join(outDir,'assets',bundle)),sdkEntry:hashFile(sdk),pngValidator:hashFile(validator),labClient:hashFile(join(root,'client.js')),headers:sha(JSON.stringify(headers))},steps:[],instrumentation:{expectedLocalControls:2,localControls:[],servedLocalControls:[],directRawAttemptByContext:0,directRawAttemptByRoute:0,rawCspConsoleEvents:0,unclassifiedBlockedRequests:0,validatorHttpRequests:0,websocketsBeforeDisconnect:0,websocketsAfterDisconnect:0,workersCreated:0,unhandledPageErrors:0},outcome:'inconclusive',limits:['Local harness with project response headers, SDK and PNG validator. It is a different bundle from the deployed site.','Context request events, route interception, CSP diagnostics and document controls cannot attest worker, gateway or origin coverage.','There is no independent host collector, signed per-request attribution or exit comparison for this run. No universal routing claim.','A timeout leaves delivery unresolved. The post-observation window is finite.']}
const log=report.instrumentation
const save=()=>writeFileSync(join(root,'result.json'),JSON.stringify(report,null,2)+'\n')
const server=createServer((req,res)=>{
 const path=req.url
 const target=path==='/'?'index.html':path==='/assets/'+bundle?'assets/'+bundle:null
 const sentinel=['/observer-before','/observer-after'].includes(path)
 if(sentinel)log.servedLocalControls.push(path.slice(10))
 res.writeHead(sentinel||path==='/favicon.ico'?204:target?200:404,{...headers,'Cache-Control':'no-store','Content-Type':path==='/'?'text/html':'text/javascript'})
 res.end(target?readFileSync(join(outDir,target)):undefined)
})
await new Promise(r=>server.listen(0,'127.0.0.1',r))
const base='http://127.0.0.1:'+server.address().port
let browser,context,stage='launch',after=false
const observe=u=>{
 try{
  const url=new URL(u)
  if(url.origin===base)return 'local'
  if(url.hostname==='raw.githubusercontent.com')return 'raw'
  if(url.origin==='https://validator.nymtech.net')return 'validator'
  if(url.protocol==='blob:'||url.protocol==='data:')return 'memory'
 }catch{}
 return 'unknown'
}
try {
 browser=await chromium.launch({channel:'chrome',headless:true})
 report.browser=browser.version()
 context=await browser.newContext({serviceWorkers:'block'})
 context.on('request',r=>{
  const dest=observe(r.url())
  if(dest==='raw')log.directRawAttemptByContext++
  if(dest==='validator')log.validatorHttpRequests++
  if(dest==='local'&&r.url().startsWith(base+'/observer-'))log.localControls.push(r.url().split('/observer-')[1])
 })
 await context.route('**/*',async route=>{
  const dest=observe(route.request().url())
  if(dest==='raw')log.directRawAttemptByRoute++
  if(dest==='unknown')log.unclassifiedBlockedRequests++
  if(['local','validator','memory'].includes(dest))await route.continue()
  else await route.abort('blockedbyclient')
 })
 await context.addInitScript(()=>{
  window.monitor={rawCsp:0,otherCsp:0}
  window.addEventListener('securitypolicyviolation',e=>{
   if(String(e.blockedURI).includes('raw.githubusercontent.com'))window.monitor.rawCsp++
   else window.monitor.otherCsp++
  })
 })
 const page=await context.newPage()
 page.on('worker',()=>log.workersCreated++)
 page.on('websocket',()=>after?log.websocketsAfterDisconnect++:log.websocketsBeforeDisconnect++)
 page.on('pageerror',()=>log.unhandledPageErrors++)
 page.on('console',msg=>{if(/raw\.githubusercontent\.com/.test(msg.text())&&/content security policy|refused to connect|violates/.test(msg.text().toLowerCase()))log.rawCspConsoleEvents++})
 let navigations=0
 page.on('framenavigated',f=>{if(f===page.mainFrame())navigations++})
 await page.goto(base)
 await page.waitForFunction(()=>!!window.step)
 for(stage of ['before','setup','metadata','disconnect','png','after']){
  if(stage==='png')after=true
  const deadline=stage==='setup'?80000:stage==='metadata'?30000:15000
  let timer
  const value=await Promise.race([page.evaluate(n=>window.step(n),stage),new Promise((_,reject)=>timer=setTimeout(()=>reject(Error('timeout')),deadline))]).finally(()=>clearTimeout(timer))
  report.steps.push(value)
  save()
  console.log(value.stage,value.status,value.ms,value.state||'')
  if(value.status==='failed')throw Error('step')
  if(stage==='metadata')await delay(1200)
  if(stage==='png')await delay(5000)
 }
 Object.assign(log,await page.evaluate(()=>window.monitor))
 log.mainDocumentNavigations=navigations
 log.documentRawResourceTimings=await page.evaluate(()=>performance.getEntriesByType('resource').filter(r=>r.name.includes('raw.githubusercontent.com')).length)
 report.postAttemptObservationMs=5000
 const [,init,m,d,f]=report.steps
 const raw=log.directRawAttemptByContext+log.directRawAttemptByRoute+log.rawCspConsoleEvents+log.rawCsp+log.documentRawResourceTimings
 const controls=log.localControls.join()==='before,after'&&log.servedLocalControls.join()==='before,after'
 const complete=controls&&navigations===1&&init.state==='ready'&&m.state==='ready'&&m.bodyConsumed&&m.digestMatched&&d.state==='shutdown'&&!d.counts.png&&f.before==='shutdown'&&f.state==='shutdown'&&f.counts.png===1&&f.status==='rejected'&&f.receivedResponse===false&&f.reason!=='timeout'&&!log.unclassifiedBlockedRequests&&!log.unhandledPageErrors&&!log.otherCsp
 report.outcome=raw?'direct browser attempt detected':complete?'fresh read rejected after shutdown, no direct attempt observed':'inconclusive'
 report.directBrowserFallbackObserved=raw?true:complete?false:null
 if(raw)report.release='BLOCK'
}catch(e){report.failure={stage,reason:e?.message==='timeout'?'observation timeout':'lifecycle did not complete'}}
finally{
 if(browser)await browser.close().catch(()=>{})
 server.close()
 report.finishedAt=new Date().toISOString()
 save()
 console.log(report.outcome)
}
