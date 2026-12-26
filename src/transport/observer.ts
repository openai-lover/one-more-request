// api.ipify.org is the IPv4 endpoint. Reject malformed, mapped or non-IPv4
// answers. Compare in this closure only. No address, digest or stable ID leaves it.
type Observation={when:string;topologyAt:string;nodes:number;epoch:number;fresh:boolean;listed:boolean}
type Topology={nodes?:{pagination:{total:number};data:{supported_roles?:{exit_ipr?:boolean};ip_addresses?:unknown[]}[]};refreshed_at?:string;status?:{fresh?:{current_epoch_id:number}}}
const ipv4=(s:string)=>s.split('.').length===4&&s.split('.').every(x=>/^(0|[1-9]\d?\d?)$/.test(x)&&Number(x)<256)
export function compare(s:string,t:Topology,at:number):Observation{
 const rows=t.nodes?.data,epoch=t.status?.fresh?.current_epoch_id
 const ts=Date.parse(String(t.refreshed_at).replace(/^(\d{4}-\d\d-\d\d) (\d\d:\d\d:\d\d)\.([0-9]{3})[0-9]* \+00:00:00$/,'$1T$2.$3Z'))
 if(!ipv4(s)||!Number.isFinite(ts)||!Number.isFinite(at)||!Array.isArray(rows)||rows.length===0||
  rows.length!==t.nodes?.pagination.total||typeof epoch!=='number'||!Number.isSafeInteger(epoch)||epoch<0)
  throw Error('Incomplete comparison')
 const fresh=ts<=at+15000&&at-ts<=300000
 const listed=fresh&&rows.some(n=>n.supported_roles?.exit_ipr===true&&Array.isArray(n.ip_addresses)&&n.ip_addresses.includes(s))
 return {when:new Date(at).toISOString(),topologyAt:new Date(ts).toISOString(),nodes:rows.length,epoch,fresh,listed}
}
export const listURL='https://validator.nymtech.net/api/v1/unstable/nym-nodes/skimmed/exit-gateways/all'
export function observers(){
 let first=''
 const seen:(Observation|null)[]=[]
 return {
  async sample(get:(url:string)=>Promise<Response>){
   let observation=null, candidate=''
   const before=seen.length===0
   try{
    const answer=await get(before?'https://api.ipify.org/':'https://api.ipify.org/?format=json')
    if(!answer.ok||answer.redirected)throw Error()
    const body=await answer.text(),at=Date.now()
    candidate=before?body.trim():JSON.parse(body).ip
    if(typeof candidate!=='string'||!ipv4(candidate))throw Error()
    const response=await fetch(listURL,{redirect:'error',credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(12000)})
    if(!response.ok)throw Error()
    observation=compare(candidate,await response.json(),at)
   }catch{/* Missing, stale and malformed answers never authorize a match. */}
   seen.push(observation)
   if(before&&observation)first=candidate
   const same=before||!observation||!first?null:first===candidate
   if(!before)first=''
   return {before:seen[0],after:seen[1]??null,same}
  }
 }
}
export function validPair(x:unknown){
 const record=x as {before:Observation;after:Observation;same:boolean}
 const ok=(r:Observation)=>{
  if(!r||r.listed!==true||r.fresh!==true||!Number.isSafeInteger(r.nodes)||r.nodes<1||!Number.isSafeInteger(r.epoch)||r.epoch<0)return false
  const delay=Date.parse(r.when)-Date.parse(r.topologyAt)
  return delay>=-15000&&delay<=300000
 }
 return !!record&&ok(record.before)&&ok(record.after)&&record.same===true&&
  Date.parse(record.before.when)<Date.parse(record.after.when)
}
