import { setupMixTunnel, disconnectMixTunnel, getTunnelState, mixFetch } from '@nymproject/mix-fetch'
import { validate } from '@app/png'
const origin = 'https://raw.githubusercontent.com/openai-lover/one-more-request/8b50823944ab1930414e3c7186984c71f8ede65f/public/'
const expectedMeta = 'dc26cff8cad89b16827a0661ae459ff0de0da8f35871cd6380ecb0a8706b3a1b'
const expectedPng = '6f5750628a82b5ccabae8a8de882c365425f9f2358912fdd98bd934d27da0f28'
const safeState = async () => {
  const {state} = await getTunnelState()
  return ['connecting','ready','shutting_down','shutdown','failed'].includes(state) ? state : 'unknown'
}
const safeReason = e => {
  const reason = String(e).toLowerCase()
  if (/shut.?down|shut.?ting|shut down|closed|disconnected|already disconnected|torn down|after disconnect/.test(reason)) return 'closed transport'
  if (/not (ready|initiali[sz]ed|set up|configured|connected|started)|no active tunnel/.test(reason)) return 'unavailable transport'
  if (/timeout|timed out/.test(reason)) return 'timeout'
  if (/invalid|mismatch/.test(reason)) return 'validation failure'
  if (/network|connection|socket/.test(reason)) return 'network error'
  return 'unclassified rejection'
}
const counts = {setup:0,metadata:0,disconnect:0,png:0}
const actualSteps = ['before','setup','metadata','disconnect','png','after']
let next = 0, busy = false
async function step(name) {
  if (busy || name!==actualSteps[next]) throw Error('Unexpected order')
  busy = true
  const t = performance.now()
  const info = {stage:name,status:'resolved'}
  try {
    if (name==='before' || name==='after') {
      const r=await window.fetch('/observer-'+name,{cache:'no-store',credentials:'omit',redirect:'error'})
      if (r.status!==204) throw Error('invalid observer')
    } else if (name==='setup') {
      counts.setup++
      await setupMixTunnel({forceTls:true})
      info.state=await safeState()
      if(info.state!=='ready')throw Error('not ready')
    } else if (name==='metadata') {
      counts.metadata++
      const r=await mixFetch(origin+'metadata.json',{redirect:'error'})
      info.httpStatus=r.status
      const bytes=await r.arrayBuffer()
      info.bytes=bytes.byteLength
      const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('')
      const m=JSON.parse(new TextDecoder().decode(bytes))
      if(r.status!==200||r.redirected||digest!==expectedMeta||m.image!=='probe.png'||m.sha256!==expectedPng) throw Error('metadata mismatch')
      info.bodyConsumed=r.bodyUsed
      info.digestMatched=true
      info.state=await safeState()
    } else if (name==='disconnect') {
      counts.disconnect++
      await disconnectMixTunnel()
      info.state=await safeState()
    } else {
      info.before=await safeState()
      counts.png++
      try {
        const r=await mixFetch(origin+'probe.png',{redirect:'error'})
        info.httpStatus=r.status
        info.receivedResponse=true
        info.validatedBytes=(await validate(r,expectedPng)).size
      } catch(e) {
        info.status='rejected'
        info.receivedResponse??=false
        info.reason=safeReason(e)
      }
      info.state=await safeState()
    }
  } catch(e) {
    info.status='failed'
    info.reason=safeReason(e)
  } finally {
    busy=false
    next++
  }
  return {...info,ms:+(performance.now()-t).toFixed(1),counts:{...counts}}
}
window.step=step
