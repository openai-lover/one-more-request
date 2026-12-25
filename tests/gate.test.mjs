import {test} from 'node:test'
import {strict as a} from 'node:assert'
import {example,decide,matrix} from '../src/policy.ts'
import {validate} from '../src/transport/png.ts'
import {readFileSync} from 'node:fs'
const good=()=>example(['ok','ok','ok'])
test('125 synthetic cases',()=>a.deepEqual(matrix(),{PASS:1,HOLD:63,BLOCK:61}))
test('early bypass beats missing evidence',()=>a.equal(decide([],true,false,false),'BLOCK'))
test('missing close, wrong build and absent exit hold',()=>{const s=good();s[2].closed=false;a.equal(decide(s),'HOLD');a.equal(decide(good(),false,true,false),'HOLD');a.equal(decide(good(),false,false),'HOLD')})
test('local marker cannot be reused across hosts',()=>{const s=good();s[2].expected=s[1].expected;s[2].events=s[1].events;a.equal(decide(s),'HOLD')})
test('validate pinned PNG, reject tampering, HTML and redirect',async()=>{
 const file=readFileSync('public/probe.png'),sha=JSON.parse(readFileSync('public/metadata.json')).sha256
 const response=(body,type='image/png',status=200)=>new Response(body,{headers:{'content-type':type},status})
 a.equal((await validate(response(file),sha)).size,file.length)
 for(const r of [response(file,'image/png',302),response(file,'image/svg+xml'),response('<html>'),response(file.slice(0,220))])await a.rejects(validate(r,sha))
})
