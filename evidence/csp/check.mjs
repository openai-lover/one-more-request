// Reads the saved record and exercises the verifier without launching Chrome.
import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {checkRecord} from './verify.mjs'
const app=process.argv[2]?resolve(process.argv[2]):fileURLToPath(new URL('../../',import.meta.url))
const record=JSON.parse(readFileSync(new URL('./result.json',import.meta.url)))
function check(r){
 assert.equal(r.result,'three deliberate direct loads blocked by enforced CSP')
 assert.equal(checkRecord(r,app),true)
}
check(record)
const changes=[
 r=>r.trials[1].observations[0].violations=[],
 r=>r.trials[1].observations[1].violations[0].disposition='report',
 r=>r.trials[1].observations[2].violations[0].directive='connect-src',
 r=>r.trials[1].observations[2].violations[0].trusted=false,
 r=>r.trials[1].observations[0].atCollector=1,
 r=>r.trials[1].observations[0].timeout=true,
 r=>r.trials[1].observations[1].violations[0].policyMatches=false,
 r=>r.trials[1].observations[1].violations[0].targetMatches=false,
 r=>r.trials[0].observations[0].atCollector=0,
 r=>r.trials.pop(),
 r=>r.sameOriginMetadataMatches=false,
 r=>r.applicationResponseHeadersMatch=false,
 r=>r.offLoopbackRouteAttempts++,
 r=>r.webSocketAttempts++,
 r=>r.hashes.allAssets='0'.repeat(64),
 r=>r.releaseDecision='PASS',
 r=>r.result='inconclusive'
]
for(const change of changes){
 const variant=structuredClone(record)
 change(variant)
 assert.throws(()=>check(variant),assert.AssertionError)
}
console.log('Saved record matched. Synthetic contradictions rejected '+changes.length+'/'+changes.length+'. Overall release HOLD.')
