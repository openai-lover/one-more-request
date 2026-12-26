import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {exercise,ownership} from '../src/transport/ownership.ts'
for(const route of ['direct','nym']){
 const r=JSON.parse(readFileSync('evidence/public/ownership-'+route+'.json'))
 test(route+' saved eth_call gates owner reads',async()=>{
  assert.equal(r.route,route);assert.equal(r.status,'checked');assert.equal(r.block,r.repeat);assert.equal(r.chainWrites,0)
  const seen=[]
  const x=await exercise(r.output,r.height,async url=>{
   const file=url.split('/').pop();seen.push(file)
   return new Response(readFileSync('public/'+file),{headers:{'Content-Type':file.endsWith('.png')?'image/png':'application/json'}})
  },()=>{})
  assert.deepEqual(x.counts,[2,0,2]);assert.deepEqual(x.counts,r.counts)
  assert.deepEqual(seen,['metadata.json','probe.png','metadata.json','probe.png'])
  assert.equal(x.img.size,r.imageBytes)
 })
 test(route+' refuses changes to owner, URI, height and digest before network',async()=>{
  for(let j=0;j<8;j++){
   const pos=2+(j+1)*64-1, edited=r.output.slice(0,pos)+(r.output[pos]==='1'?'0':'1')+r.output.slice(pos+1)
   await assert.rejects(ownership(edited,r.height))
  }
  await assert.rejects(ownership(r.output,'0x1'))
 })
}
