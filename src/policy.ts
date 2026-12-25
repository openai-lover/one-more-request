export const kinds=['RPC','metadata','PNG']
type Entry={nonce:string,direct:boolean}
export type EventSet={host:string,expected:string,events:Entry[],closed:boolean}
export function example(conditions:string[]):EventSet[]{
 return kinds.map((host,i)=>{
 const state=conditions[i],expected='synthetic-'+i
 const entry={nonce:state==='wrong'?'other':expected,direct:state==='direct'}
 return {host,expected,events:state==='missing'?[]:state==='duplicate'?[entry,entry]:[entry],closed:true}
 })
}
export function decide(data:EventSet[],attempt=false,exit=true,build=true){
 if(attempt||data.some(x=>x.events.some(e=>e.direct)))return 'BLOCK'
 if(!exit||!build||data.length!==kinds.length||new Set(data.map(x=>x.expected)).size!==data.length||data.some((x,i)=>!x.expected||x.host!==kinds[i]||!x.closed||x.events.length!==1||x.events[0].nonce!==x.expected))return 'HOLD'
 return 'PASS'
}
export function matrix(){
 const states=['ok','missing','wrong','direct','duplicate'],count={PASS:0,HOLD:0,BLOCK:0}
 for(const x of states)for(const y of states)for(const z of states)count[decide(example([x,y,z]))]++
 return count
}
