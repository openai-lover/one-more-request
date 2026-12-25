import {matrix,decide,example} from '../src/policy.ts'
import {readFileSync} from 'node:fs'
import {strict as a} from 'node:assert'
import {createHash} from 'node:crypto'
const read=f=>JSON.parse(readFileSync(f))
const x=read('contracts/local.json'),meta=read('public/metadata.json')
const digest=createHash('sha256').update(readFileSync('public/probe.png')).digest('hex')
const outcomes=matrix()
a.deepEqual(outcomes,{PASS:1,HOLD:63,BLOCK:61})
a.equal(decide(example(['ok','ok','ok']),false,false),'HOLD')
a.equal(digest,meta.sha256);a.equal(digest,x.sha256)
function verify(r){
 if(r.chainId!==31337||!r.transferEvent||!r.before||!r.after)return 'inconclusive'
 if(r.H2<=r.H1||r.transferEvent.tokenId!==String(r.tokenId)||r.before.owner!==r.transferEvent.from||r.after.owner!==r.transferEvent.to||r.before.owner===r.after.owner||r.before.viewer!==r.after.viewer||r.after.viewer===r.after.owner||r.before.blockHash===r.after.blockHash)return 'rejected'
 for(const [rec,h,n] of [[r.before,r.H1,1],[r.after,r.H2,0],[r.newOwnerControl,r.H2,1]]){
 if(!rec?.stable||!rec.blockHash)return 'inconclusive'
 if(rec.blockNumber!==h||rec.imageRequests!==n||rec.metadataRequests!==n||Number(rec.viewer===rec.owner)!==n)return 'rejected'
 }
 return 'verified'
}
a.equal(verify(x),'verified')
a.equal(verify({...x,chainId:97}),'inconclusive')
a.equal(verify({...x,tokenId:50}),'rejected')
a.equal(verify({...x,transferEvent:null}),'inconclusive')
a.equal(verify({...x,after:{...x.after,owner:x.owner}}),'rejected')
console.log({localTransfer:verify(x),digest,outcomes,release:'inconclusive',reason:'No combined BSC transfer, independent destination and exit evidence.'})
