import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'

export function assess(report,expectedClientHash){
 const no=(reason,status='inconclusive')=>({status,reason})
 if(!report||!report.instrumentation||!Array.isArray(report.steps))return no('missing evidence')
 const x=report.instrumentation
 const raw=['directRawAttemptByContext','directRawAttemptByRoute','rawCspConsoleEvents','rawCsp','documentRawResourceTimings']
 if(raw.some(k=>x[k]>0))return no('a direct raw-host attempt is visible','rejected')
 if(raw.some(k=>x[k]!==0))return no('missing observation coverage')
 if(!report.finishedAt||!Number.isFinite(Date.parse(report.recordedAt))||!(Date.parse(report.finishedAt)>Date.parse(report.recordedAt)))return no('missing finalization')
 if(report.assetCommit!=='8b50823944ab1930414e3c7186984c71f8ede65f'||report.hashes?.labClient!==expectedClientHash||report.sdk!=='3.1.2'||report.tunnel!=='0.3.7')return no('unexpected lab version or artifact','rejected')
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
 const ctr=['before','after']
 if(!same(x.localControls,ctr)||!same(x.servedLocalControls,ctr)||x.expectedLocalControls!==2)return no('control mismatch')
 if(x.mainDocumentNavigations!==1||[x.workersCreated,x.websocketsBeforeDisconnect,x.validatorHttpRequests].some(n=>!Number.isInteger(n)||n<1)||x.websocketsAfterDisconnect!==0||x.unhandledPageErrors!==0||x.otherCsp!==0||x.unclassifiedBlockedRequests!==0||report.postAttemptObservationMs!==5000)return no('instrumentation or observer scope mismatch')
 const stages=['before','setup','metadata','disconnect','png','after']
 const counters=['setup','metadata','disconnect','png']
 if(report.steps.length!==stages.length)return no('missing step')
 for(const [i,s] of report.steps.entries()){
  if(!s||s.stage!==stages[i]||!Number.isFinite(s.ms)||s.ms<0||s.status!==(i===4?'rejected':'resolved'))return no('lifecycle not completed in order')
  if(counters.some((field,n)=>s.counts?.[field]!==Number(n<i)))return no('call count mismatch','rejected')
 }
 const [,setup,meta,disconnect,png]=report.steps
 if(setup.state!=='ready'||meta.state!=='ready'||meta.httpStatus!==200||meta.bodyConsumed!==true||meta.digestMatched!==true||meta.bytes!==123)return no('metadata or tunnel was not ready')
 if(disconnect.state!=='shutdown'||png.before!=='shutdown'||png.state!=='shutdown')return no('shutdown not demonstrated')
 if(png.receivedResponse||png.httpStatus!=null||png.validatedBytes!=null)return no('post-shutdown response','rejected')
 if(png.receivedResponse!==false||png.reason!=='closed transport')return no('rejection cause uncertain')
 return {status:'verified',reason:'local lifecycle record consistent',scope:'No direct attempt observed. Host receipt and release eligibility remain unverified.'}
}
if(import.meta.url===pathToFileURL(resolve(process.argv[1]||'.')).href){
 const digest=createHash('sha256').update(readFileSync(new URL('client.js',import.meta.url))).digest('hex')
 let check
 try{
  check=assess(JSON.parse(readFileSync(new URL('result.json',import.meta.url),'utf8')),digest)
 }catch{check={status:'inconclusive',reason:'missing or malformed evidence'}}
 console.log(check)
 process.exitCode=check.status==='verified'?0:check.status==='rejected'?1:2
}
