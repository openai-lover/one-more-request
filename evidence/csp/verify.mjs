import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'

export const sha=bytes=>createHash('sha256').update(bytes).digest('hex')
export const json=(app,name)=>JSON.parse(readFileSync(join(app,name)))
export const probes=['fetch','xhr','img']
export const phases=['before','application','after']
export const policyHeaders=app=>Object.fromEntries(json(app,'vercel.json').headers
  .find(row=>row.source==='/(.*)').headers.map(h=>[h.key,h.value]))
export function checkRecord(r,app) {
  const baseline=json(app,'evidence/browser/report.json')
  const release=json(app,'deployments/release.json')
  const headers=policyHeaders(app)
  const csp=headers['Content-Security-Policy']
  assert.equal(r.version,1)
  assert.equal(r.releaseDecision,'HOLD')
  assert.match(r.browser,/^[0-9.]+$/)
  assert.match(r.recordedAt,/^20\d\d-\d\d-\d\dT\d\d:\d\d:\d\d\.\d\d\dZ$/)
  assert.equal(r.referenceCommit,release.sourceCommit)
  assert.equal(r.hashes.allAssets,baseline.filesHash)
  assert.equal(r.hashes.index,baseline.indexHash)
  assert.equal(r.hashes.headers,sha(JSON.stringify(headers)))
  assert.equal(r.hashes.headers,json(app,'evidence/lifecycle/result.json').hashes.headers)
  assert.equal(r.hashes.run,sha(readFileSync(new URL('./run.mjs',import.meta.url))))
  assert.equal(r.hashes.verify,sha(readFileSync(new URL('./verify.mjs',import.meta.url))))
  assert.ok(release.publicChecks.app.length>0)
  assert.ok(release.publicChecks.app.every(x=>x.csp===csp))
  assert.equal(r.applicationResponseHeadersMatch,true)
  assert.equal(r.applicationReady,true)
  assert.equal(r.sameOriginMetadataMatches,true)
  assert.equal(r.offLoopbackRouteAttempts,0)
  assert.equal(r.webSocketAttempts,0)
  assert.equal(r.uncaughtErrors,0)
  assert.equal(r.unexpectedViolations,0)
  assert.equal(r.unexpectedCollectorHits,0)
  assert.deepEqual(r.trials.map(x=>x.phase),phases)
  for(const row of r.trials) {
    const appPage=row.phase==='application'
    assert.deepEqual(row.observations.map(x=>x.api),probes)
    for(const o of row.observations) {
      assert.equal(o.loaded,!appPage)
      assert.equal(o.error,appPage)
      assert.equal(o.timeout,false)
      assert.equal(o.atCollector,appPage?0:1)
      assert.deepEqual(o.violations,appPage?[{
        directive:o.api==='img'?'img-src':'connect-src',disposition:'enforce',
        targetMatches:true,policyMatches:true,trusted:true
      }]:[])
    }
  }
  return true
}
