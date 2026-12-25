// Local-only negative test. The public page is never navigated to.
// Controls and target use two ephemeral loopback ports, no credentials.
import {createServer} from 'node:http'
import {readFileSync,readdirSync,statSync} from 'node:fs'
import {resolve,join,extname} from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {setTimeout as delay} from 'node:timers/promises'
import {phases,probes,policyHeaders,checkRecord,sha,json} from './verify.mjs'
const app=process.argv[2]?resolve(process.argv[2]):fileURLToPath(new URL('../../',import.meta.url))
const dist=join(app,'dist')
const servers=[]
let browser,stage='setup'
const record={
 version:1,recordedAt:new Date().toISOString(),scope:'Local production assets in an isolated browser. One secondary loopback origin. No Nym tunnel or live hosts.',
 releaseDecision:'HOLD',result:'inconclusive',offLoopbackRouteAttempts:0,webSocketAttempts:0,uncaughtErrors:0,unexpectedViolations:0,unexpectedCollectorHits:0,trials:[],
 limits:['A direct request was induced by test code, not by the live Nym button.','The collector is a second local HTTP origin, not GitHub, a chain RPC or a real exit.','No packet capture, complete worker coverage or deployed-site CSP can be inferred from this run.']
}
const serve=async fn=>{
 const server=createServer(fn)
 servers.push(server)
 await new Promise((ok,no)=>{server.on('error',no);server.listen(0,'127.0.0.1',ok)})
 return 'http://127.0.0.1:'+server.address().port
}
try {
 const {chromium}=await import(pathToFileURL(join(app,'node_modules/playwright/index.mjs')))
 const headers=policyHeaders(app)
 const csp=headers['Content-Security-Policy']
 const files=new Map(readdirSync(dist,{recursive:true}).filter(f=>statSync(join(dist,f)).isFile()).sort().map(f=>[f,readFileSync(join(dist,f))]))
 record.referenceCommit=json(app,'deployments/release.json').sourceCommit
 record.hashes={index:sha(files.get('index.html')),allAssets:sha(JSON.stringify(Array.from(files,([name,data])=>[name,sha(data)]))),
   headers:sha(JSON.stringify(headers)),run:sha(readFileSync(new URL('./run.mjs',import.meta.url))),verify:sha(readFileSync(new URL('./verify.mjs',import.meta.url)))}
 const expected=json(app,'evidence/browser/report.json')
 if(record.hashes.allAssets!==expected.filesHash||record.hashes.index!==expected.indexHash)throw Error()
 const contentType={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.json':'application/json','.svg':'image/svg+xml','.woff2':'font/woff2'}
 const hits=new Map(phases.flatMap(p=>probes.map(api=>['/'+p+'/'+api,0])))
 const noStore={'Cache-Control':'no-store'}
 let origin
 const secondary=await serve((req,res)=>{
   if(!hits.has(req.url)||req.method!=='GET'){record.unexpectedCollectorHits++;res.writeHead(404);res.end();return}
   hits.set(req.url,hits.get(req.url)+1)
   const name=req.url.endsWith('/img')?'probe.png':'metadata.json'
   res.writeHead(200,{...noStore,'Access-Control-Allow-Origin':origin,'Content-Type':contentType[extname(name)]})
   res.end(files.get(name))
 })
 origin=await serve((req,res)=>{
   // A separate bare control document permits only this specific collector.
   if(req.url==='/local-control'){
     res.writeHead(200,{...noStore,'Content-Type':'text/html','Content-Security-Policy':"default-src 'none'; connect-src "+secondary+"; img-src "+secondary})
     res.end('<!doctype html><title>Local control</title>');return
   }
   const name=req.url==='/'?'index.html':req.url.slice(1)
   if(!files.has(name)){res.writeHead(req.url==='/favicon.ico'?204:404);res.end();return}
   res.writeHead(200,{...headers,...noStore,'Content-Type':contentType[extname(name)]||'application/octet-stream'})
   res.end(files.get(name))
 })
 stage='isolated-browser'
 browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-background-networking','--disable-component-update','--disable-sync','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']})
 record.browser=browser.version()
 record.playwright=json(app,'node_modules/playwright/package.json').version
 record.node=process.version
 const context=await browser.newContext({serviceWorkers:'block',locale:'en-US',timezoneId:'UTC'})
 await context.route('**/*',route=>{
   const address=new URL(route.request().url())
   if(address.origin===origin||address.origin===secondary)return route.continue()
   record.offLoopbackRouteAttempts++
   return route.abort('blockedbyclient')
 })
 await context.routeWebSocket('**/*',socket=>{record.webSocketAttempts++;return socket.close()})
 const pages=[]
 for(const phase of phases){
   stage=phase
   const appPage=phase==='application'
   stage=phase+'-newpage'
   const page=await context.newPage()
   page.setDefaultTimeout(5500)
   page.on('pageerror',()=>record.uncaughtErrors++)
   stage=phase+'-hook'
   await page.addInitScript(({target,policy})=>{
     window.localAudit={observations:[],unexpected:0,active:null}
     addEventListener('securitypolicyviolation',evt=>{
       const audit=window.localAudit
       if(!audit.active){audit.unexpected++;return}
       let targetMatches=false
       try{targetMatches=new URL(evt.blockedURI).origin===target}catch{}
       audit.active.violations.push({directive:evt.effectiveDirective,disposition:evt.disposition,
         targetMatches,policyMatches:evt.originalPolicy===policy,trusted:evt.isTrusted})
     })
   },{target:secondary,policy:csp})
   stage=phase+'-load'
   const response=await page.goto(origin+(appPage?'/':'/local-control'),{waitUntil:'load'})
   if(response.status()!==200)throw Error()
   if(appPage){
     record.applicationResponseHeadersMatch=Object.entries(headers).every(([k,v])=>response.headers()[k.toLowerCase()]===v)
     await page.locator('[data-run]:enabled').first().waitFor()
     record.applicationReady=true
     const data=await page.evaluate(async()=>Array.from(new Uint8Array(await (await fetch('/metadata.json',{credentials:'omit'})).arrayBuffer())))
     record.sameOriginMetadataMatches=sha(Buffer.from(data))===sha(files.get('metadata.json'))
   }
   pages.push({page,phase})
   for(const api of probes){
     stage=phase+'-'+api
     await page.evaluate(async({api,url})=>{
       const audit=window.localAudit
       const o={api,loaded:false,error:false,timeout:false,violations:[]}
       audit.active=o
       audit.observations.push(o)
       let timer
       const direct=async()=>{
         if(api==='fetch'){
           const response=await fetch(url,{credentials:'omit',cache:'no-store',redirect:'error'})
           return response.ok&&(await response.arrayBuffer()).byteLength>0
         }
         return new Promise((ok,no)=>{
           if(api==='xhr'){
             const xhr=new XMLHttpRequest()
             xhr.open('GET',url);xhr.responseType='arraybuffer'
             xhr.onload=()=>ok(xhr.status===200&&xhr.response.byteLength>0)
             xhr.onerror=()=>no(Error());xhr.send()
           }else{
             const img=new Image()
             img.onload=()=>ok(img.naturalWidth>0)
             img.onerror=()=>no(Error());img.src=url
           }
         })
       }
       try{o.loaded=await Promise.race([direct(),new Promise((_,no)=>timer=setTimeout(()=>{o.timeout=true;no(Error())},3000))])}
       catch{o.error=true}
       finally{clearTimeout(timer)}
       await new Promise(r=>setTimeout(r,125))
       audit.active=null
     },{api,url:secondary+'/'+phase+'/'+api})
   }
 }
 await delay(500)
 for(const {page,phase} of pages){
   const audit=await page.evaluate(()=>window.localAudit)
   record.unexpectedViolations+=audit.unexpected
   record.trials.push({phase,observations:audit.observations.map(o=>({...o,atCollector:hits.get('/'+phase+'/'+o.api)}))})
 }
 stage='compare'
 if(record.trials[1].observations.some(o=>o.atCollector>0||o.loaded))record.result='direct delivery observed'
 checkRecord(record,app)
 record.result='three deliberate direct loads blocked by enforced CSP'
} catch(err) {
 record.failure={stage,reason:['EPERM','EACCES','ENOENT','ERR_ASSERTION'].includes(err.code)?err.code:err.name==='TimeoutError'?'timeout':'test could not complete'}
 record.errorType=String(err.message).match(/ERR_[A-Z_]+/)?.[0]
 process.exitCode=2
} finally {
 if(browser)await browser.close().catch(()=>{})
 for(const s of servers){s.closeAllConnections();s.close()}
 record.finishedAt=new Date().toISOString()
 console.log(JSON.stringify(record,null,2))
}
