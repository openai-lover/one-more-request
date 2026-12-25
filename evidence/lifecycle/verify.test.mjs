import {strict as assert} from 'node:assert'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {assess} from './verify.mjs'
const original=JSON.parse(readFileSync(new URL('result.json',import.meta.url)))
const key=createHash('sha256').update(readFileSync(new URL('client.js',import.meta.url))).digest('hex')
const check=(change)=>{const r=structuredClone(original);change(r);return assess(r,key).status}
test('sample supports only a local consistency result',()=>assert.equal(assess(original,key).status,'verified'))
test('synthetic changes cannot support the same claim',()=>{
 assert.equal(check(r=>{r.instrumentation.rawCsp=1}),'rejected')
 assert.equal(check(r=>{r.steps[4].receivedResponse=true}),'rejected')
 assert.equal(check(r=>{r.instrumentation.localControls.pop()}),'inconclusive')
 assert.equal(check(r=>{r.steps[3].counts.png=1}),'rejected')
 assert.equal(check(r=>{r.steps[4].reason='timeout'}),'inconclusive')
 assert.equal(check(r=>{r.hashes.labClient='wrong'}),'rejected')
 assert.equal(check(r=>{r.steps[4].before='ready'}),'inconclusive')
})
