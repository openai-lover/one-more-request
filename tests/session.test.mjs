import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {audit} from '../src/transport/audit.ts'
import {validPair,compare} from '../src/transport/observer.ts'
import saved from '../evidence/public/session-audit.json' with {type:'json'}
const get=async url=>new Response(readFileSync('public/'+url.split('/').pop()),{headers:{'Content-Type':url.endsWith('.png')?'image/png':'application/json'}})
test('same-session saved BSC decision, two images and both bounded echoes',async()=>{
 const x=await audit(get)
 assert.deepEqual(x.counts,[2,0,2])
 assert(validPair(x.observation))
 assert(!/\b\d+\.\d+\.\d+\.\d+\b/.test(JSON.stringify(saved)))
})
test('fresh IPv4 exit only, no address exported',()=>{
 const ip='192.0.2.10',t=Date.now()
 const topology={refreshed_at:new Date(t).toISOString(),status:{fresh:{current_epoch_id:1}},nodes:{data:[{supported_roles:{exit_ipr:true},ip_addresses:[ip]}],pagination:{total:1}}}
 assert(compare(ip,topology,t).listed)
 assert(!JSON.stringify(compare(ip,topology,t)).includes(ip))
 assert(!compare(ip,topology,t+300001).listed)
 assert(!compare('192.0.2.11',topology,t).listed)
 assert.throws(()=>compare('999.0.2.10',topology,t))
 topology.nodes.data[0].supported_roles.exit_ipr=false
 assert(!compare(ip,topology,t).listed)
 topology.nodes.pagination.total++
 assert.throws(()=>compare(ip,topology,t))
})
test('a lost, stale, reordered, mismatched or bypassed observation cannot complete the session',async()=>{
 for(const mutate of [x=>x.observation.after=null,x=>x.observation.after.topologyAt=x.start.replace('2026','2025'),
   x=>x.observation.same=false,x=>x.observation.before.when=x.end,x=>x.observation.after.listed=false,
   x=>x.net.directDataHttp++,x=>x.net.blocked++,x=>x.height='1',x=>x.counts[1]++]){
  const x=structuredClone(saved);mutate(x)
  await assert.rejects(audit(get,x))
 }
})
