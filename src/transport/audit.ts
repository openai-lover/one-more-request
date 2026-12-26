import sample from '../../evidence/public/session-audit.json' with {type:'json'}
import {exercise} from './ownership.ts'
import {validPair} from './observer.ts'

// The saved record cannot re-establish the remote origin. Recheck consistency,
// time order and allowlisted bytes separately from the redacted echo verdict.
export async function audit(get:(url:string)=>Promise<Response>,s=sample){
 const start=Date.parse(s.start),end=Date.parse(s.end)
 if(!s.checked||s.chainWrites!==0||s.release!=='HOLD'||s.net.blocked!==0||s.net.directDataHttp!==0||
   !/^0x[\da-f]{64}$/.test(s.block)||!/^\d+$/.test(s.height)||s.steps.length!==9||
   !s.steps.every((x,i)=>Number.isSafeInteger(x.at)&&x.at>=0&&x.at<=s.elapsedMs&&(!i||x.at>=s.steps[i-1].at))||
   !Number.isSafeInteger(end-start)||Math.abs(end-start-s.elapsedMs)>1000||!validPair(s.observation))
    throw Error('Incomplete session')
 for(const [value,i] of [[s.observation.before,3],[s.observation.after,7]] as const){
  const ms=Date.parse(value.when)-start
  if(ms<s.steps[i].at-50||ms>s.steps[i+1].at+50)throw Error('Wrong echo order')
 }
 const checked=await exercise(s.output,'0x'+BigInt(s.height).toString(16),get,()=>{})
 if(s.counts.join(',')!==checked.counts.join(',')||s.imageBytes!==checked.img.size)throw Error('Wrong files')
 return {counts:checked.counts,height:s.height,elapsed:s.elapsedMs,observation:s.observation}
}
