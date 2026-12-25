// Offline checks only. No echo request, no raw address output or on-disk address input.
import {isIP} from 'node:net'
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
export function canonical(raw){
 if(typeof raw!=='string'||raw.includes('%'))return null
 const s=raw.trim(),family=isIP(s)
 if(family===4)return s
 if(family!==6)return null
 const ip=new URL('http://['+s+']/').hostname.slice(1,-1)
 const mapped=ip.match(/^::ffff:([0-9a-f]{1,4}):([0-9a-f]{1,4})$/i)
 return mapped?mapped.slice(1).flatMap(part=>[parseInt(part,16)>>8,parseInt(part,16)&255]).join('.'):ip
}
export function compareExitInMemory(candidate,data,at){
 const addr=canonical(candidate),nodes=data?.nodes?.data,rev=Date.parse(String(data?.refreshed_at).replace(/^(\d{4}-\d\d-\d\d) (\d\d:\d\d:\d\d)\.([0-9]{3})[0-9]* \+00:00:00$/, '$1T$2.$3Z'))
 const epoch=data?.status?.fresh?.current_epoch_id
 const unknown={result:'inconclusive',matched:null}
 if(!addr||!Array.isArray(nodes)||!nodes.length||nodes.length!==data.nodes.pagination?.total||!Number.isFinite(rev)||!Number.isInteger(epoch)||!Number.isFinite(at))return unknown
 const exits=nodes.filter(n=>n?.supported_roles?.exit_ipr===true&&Array.isArray(n.ip_addresses))
 if(!exits.length)return unknown
 const matched=exits.some(n=>n.ip_addresses.some(ip=>canonical(ip)===addr))
 const fresh=Math.abs(at-rev)<=300000;return {fresh,listedAtSnapshot:matched,result:fresh&&matched?'listed exit observed':'inconclusive',matched:fresh?matched:null,epoch,listedNodes:nodes.length,exitCandidates:exits.length,topologyAt:new Date(rev).toISOString()}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const now=Date.now()
 const synthetic={status:{fresh:{current_epoch_id:0}},refreshed_at:new Date(now).toISOString(),nodes:{pagination:{total:2},data:[{supported_roles:{exit_ipr:true},ip_addresses:['192.0.2.1','2001:db8::1']},{supported_roles:{exit_ipr:false},ip_addresses:['192.0.2.2']}]}}
 const check=(value,when=now)=>compareExitInMemory(value,synthetic,when)
 assert.equal(check('::ffff:192.0.2.1').matched,true)
 assert.equal(check('2001:0db8:0:0::1').matched,true)
 assert.equal(check('192.0.2.2').matched,false)
 assert.equal(check('192.0.2.1',now+300001).matched,null)
 assert.equal(check('bad value').matched,null)
 synthetic.nodes.pagination.total=3
 assert.equal(check('192.0.2.1').matched,null)
 const out={observedAt:new Date().toISOString(),scope:'Offline comparison tests with documentation-only addresses',synthetic:{passed:6,failed:0},topology:'https://validator.nymtech.net/api/v1/unstable/nym-nodes/skimmed/exit-gateways/all',directAttempts:0,tunneledEchoAttempts:0,result:'inconclusive',matched:null,reason:'Offline unit test. No source address measured. The topology alone cannot attest a specific route.'}
 writeFileSync(new URL('../fixtures/exit-check.json',import.meta.url),JSON.stringify(out,null,2)+'\n')
 console.log(out)
}
