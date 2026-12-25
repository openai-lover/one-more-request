import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {compareHeaders,verifySaved,verifyTimings} from '../scripts/read-evidence.mjs'
const from=f=>JSON.parse(readFileSync('evidence/'+f+'.json'))
const record=from('public/read-check')
const saved=['compatibility','deployed','deployed-recheck','deployed-final'].map(name=>from('public/'+name))
const replies=record.direct.providers.map(p=>({...p,chain:97,blocks:record.direct.blocks.map(b=>({
 height:b.height,hash:b.hash,timestamp:Date.parse(b.blockUtc)/1000
}))}))
const csv=readFileSync('evidence/timing.csv','utf8')
test('Only one recorded hash can be cross-checked. Keep the failed run inconclusive.',()=>{
 const rows=compareHeaders(saved,replies)
 assert.deepEqual(rows,record.direct.blocks)
 assert.deepEqual(rows.map(r=>r.originalHash),['matched','not retained','not retained'])
 const copy=structuredClone(saved)
 copy[2].state='read completed'
 assert.throws(()=>compareHeaders(copy,replies))
})
test('Reject provider disagreement, absent finality, stale heights, future blocks and wrong networks',()=>{
 for(const change of [
  r=>r[1].blocks[0].hash='0x'+'0'.repeat(64),
  r=>r[0].finalized=100,
  r=>r[0].blocks[2].height--,
  r=>r.forEach(p=>p.blocks[0].timestamp+=600),
  r=>r[1].chain=56,
  r=>r[1].node=r[0].node,
  r=>r.pop()
 ]){
  const r=structuredClone(replies)
  change(r)
  assert.throws(()=>compareHeaders(saved,r))
 }
 const copy=structuredClone(saved)
 copy[0].result.hash='0x'+'0'.repeat(64)
 assert.throws(()=>compareHeaders(copy,replies))
})
test('Reject a missing, reordered or failed timing row and altered p95',()=>{
 const summary=from('run')
 assert.deepEqual(verifyTimings(csv,summary),record.local.timings)
 for(const bad of [csv.trim().split('\n').slice(0,-1).join('\n'),csv.replace('1,Nym,Nym,RPC','1,Nym,Direct,RPC'),csv.replace('success','timeout')]){
  assert.throws(()=>verifyTimings(bad,summary))
 }
 summary.Nym.batch.p95++
 assert.throws(()=>verifyTimings(csv,summary))
})
test('A local record cannot claim approval or replace an original hash with a retrospective result',()=>{
 verifySaved(record,record.local)
 for(const edit of [r=>r.release='PASS',r=>r.direct.blocks[1].originalHash='matched',r=>r.local.lifecycle.sdkEntry='different',r=>r.direct.fixture.matched=false]){
  const r=structuredClone(record)
  edit(r)
  assert.throws(()=>verifySaved(r,record.local))
 }
})

import {nodeRecord} from '../scripts/node-record.mjs'
test('A fresh Nym Node run must match the exact reference and both block reads',()=>{
 const data=readFileSync('evidence/public/read-check.json')
 const run=from('public/node-tunnel')
 assert.equal(nodeRecord(run,data),'consistent')
 assert.equal(nodeRecord(run,Buffer.concat([data,Buffer.from(' ')])),'inconclusive')
 for(const mutate of [
  r=>r.steps[2].hash='not retained',
  r=>r.steps[3].sha256='mismatch',
  r=>r.steps[4].bytes--,
  r=>r.steps[5].hash='different',
  r=>r.steps[6].state='ready',
  r=>r.steps[7].response=true,
  r=>r.steps[7].category='timeout',
  r=>r.monitor.sentinels--,
  r=>r.monitor.afterDisconnectSockets++,
  r=>r.release='PASS'
 ]){
  const copy=structuredClone(run)
  mutate(copy)
  assert.equal(nodeRecord(copy,data),'inconclusive')
 }
 for(const field of ['blockedFetch','directDataHttp']){
  const copy=structuredClone(run)
  copy.monitor[field]++
  copy.incomplete='setup'
  assert.equal(nodeRecord(copy,data),'direct attempt')
 }
})
