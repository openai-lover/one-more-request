import '@fontsource-variable/manrope/index.css'
import '@fontsource-variable/newsreader/index.css'
import './style.css'
import {validate} from './transport/png'
import {decide,example} from './policy'
import stats from '../evidence/run.json'
import local from '../contracts/local.json'
import compat from '../evidence/public/compatibility.json'
import echo from '../evidence/public/exit.json'
import lab from '../evidence/public/lab.json'
const el=(s:string)=>document.querySelector<HTMLElement>(s)!
const dialog=document.querySelector('dialog')!
const digest='72f533c136d4645d11303c205b884afeedc3bab6ea4b4a7139925a726ad27e25'
const labels=['Direct image','Image proxy','Nym mixnet']
const rows:[string,boolean,boolean][][]=[[['Image host',true,true]],[['Proxy',true,true],['Image host',false,true]],[['Entry gateway',true,false],['Image host',false,true]]]
const ticks=[0,8,18,27,37]
let i=-1,timer=0,active=false,deadline=0,left=0,direct=false
let viable=false
function draw(){
 el('[data-fault]').textContent=i===4&&!direct?'Restore evidence':'Remove evidence'
 const injected=i===4||direct,gate=decide(example(['ok','ok',injected?'missing':'ok']),direct)
 document.querySelectorAll<HTMLElement>('article').forEach((a,j)=>{
 a.classList.toggle('show',i>=1||direct)
 a.classList.toggle('lit',i===1&&j<2||i===2&&j===2)
 a.querySelector('summary')!.textContent=(i>=0?'✓ Match  ·  ':'SHA-256  ·  ')+digest.slice(0,10)
 })
 el('[data-run]').textContent=active?'Pause':i<0?'Run the comparison':i===4||direct?'Replay':'Resume'
 el('[data-next]').toggleAttribute('disabled',i>=4||direct)
 const text=[
 ['Three identical pictures','Your browser checked the bundled PNG bytes. The observer comparison is a model.','Local byte check'],
 ['One operator gets both clues','A proxy hides your IP from the host. The proxy itself still sees the image path.','By design'],
 ['Nym separates the clues','The gateway sees your IP. The host sees the path and an exit address.','By design'],
 ['The old wallet skips both files','Token '+local.tokenId+' changed hands. Metadata 1 → 0. Images 1 → 0. The new owner still loads both.','Local EVM · Blocks 1 → 2'],
 ['Evidence incomplete · Hold release','We removed one image observation. The picture still looks right. The release check cannot pass.','Fault injection · '+gate]
 ]
 const [title,explain,scope]=direct?['Direct load attempted · Block release','Even an attempt caught by browser policy fails this test. No external request was sent.','Rule test · '+gate]:i<0?['Would you ship this viewer?','Follow the visitor’s IP and the image path through each route.','45-second rehearsal']:text[i]
 el('#verdict').textContent=title;el('#detail').textContent=explain;el('#scope').textContent=scope
 el('.ruling').classList.toggle('warning',injected)
}
function schedule(){
 active=true;deadline=performance.now()+left
 timer=window.setTimeout(()=>go(i+1,true),left)
}
function go(k:number,play=false,attempt=false){
 if(!viable)return
 clearTimeout(timer);active=false;i=k;direct=attempt
 left=k<4&&k>=0?(ticks[k+1]-ticks[k])*1000:0
 if(left&&play)schedule()
 draw()
}
function pause(){clearTimeout(timer);left=Math.max(1,deadline-performance.now());active=false;draw()}
el('[data-run]').onclick=()=>{if(active)pause();else if(i<0||i===4||direct)go(0,true);else{schedule();draw()}}
el('[data-restart]').onclick=()=>go(-1)
el('[data-next]').onclick=()=>go(Math.min(4,i+1))
el('[data-fault]').onclick=()=>go(i===4&&!direct?3:4)
el('[data-direct]').onclick=()=>go(4,false,true)
el('[data-close]').onclick=()=>dialog.close()
function open(html:string){if(active)pause();el('#body').innerHTML=html;dialog.showModal()}
el('[data-evidence]').onclick=()=>open('<h2>Routing evidence</h2><b>Recorded · Chrome '+lab.chrome.split('.')[0]+' · BSC testnet 97</b><p>'+lab.startedAt.slice(0,19)+' UTC · 30 pairs · setup '+lab.first.ms+' ms</p><table><tr><th>Service</th><th>Direct</th><th>Nym</th></tr>'+(['RPC','metadata','PNG','batch'] as const).map((k,j)=>'<tr><td>'+['Chain ID','Metadata','PNG','All three'][j]+'</td>'+[stats.Direct,stats.Nym].map(s=>'<td>'+s[k].median+' / '+s[k].p95+'</td>').join('')+'</tr>').join('')+'</table><small>Median / p95 in ms · 30 of 30 batches per route. No rendering or ownership calls in these timings.</small><p>Independent echo · '+(echo.different&&echo.matched?'Different source. Matched a listed exit.':'Exit unconfirmed.')+' No raw address saved.</p><p>First separate probe · '+compat.result.setupMs+' ms setup. Finalized header '+parseInt(compat.result.height,16)+'.</p><p>Local EVM · Token 103 changed owner. The old wallet made zero file requests after transfer. This was a separate local test.</p><p><b>Release on hold.</b> No combined destination records and testnet transfer. The orange outlines model joint visibility. Independent OHTTP relays could also split the clues.</p><details><summary>Full print digest</summary><code>'+digest+'</code></details>')
el('[data-live]').onclick=()=>{
 open('<h2>Try Nym live</h2><p>This optional test contacts the Nym topology service and a gateway. It reads a finalized BSC testnet block and runs a temporary NFT transfer via eth_call. The old and new owner checks can fetch test files via Nym. No transaction is broadcast. There is no wallet or direct fallback.</p><button id="connect">Start protected read</button><p role="status" id="live"></p>')
 el('#connect').onclick=async()=>{
 const out=el('#live');el('#connect').toggleAttribute('disabled',true)
 let stage='Loading the local SDK…'
 out.textContent=stage
 try{
 const t=await import('./transport/live')
 const x=await Promise.race([t.check(s=>out.textContent=stage=s),new Promise<never>((_,reject)=>setTimeout(()=>reject(Error('Timed out')),120000))])
 out.textContent='Rechecked now · Block '+x.height+' · '+x.setup+' s setup · '+x.total+' s total. Transfer simulated · File reads '+x.counts.join(' → ')+'. PNG verified. Exit attribution pending.'
 const image=new Image(),url=URL.createObjectURL(x.img);image.alt='Verified live test PNG';image.onload=()=>URL.revokeObjectURL(url);image.src=url;out.append(image)
 }catch{out.textContent='Read incomplete. Last step: '+stage+' No direct fallback. Reload to retry with a fresh tunnel.'}
 }
}
async function load(){
 const response=await fetch('/island.png',{credentials:'omit',referrerPolicy:'no-referrer'})
 const files=await Promise.all([response.clone(),response.clone(),response].map(x=>validate(x,digest)))
 const urls=files.map(b=>URL.createObjectURL(b))
 window.addEventListener('pagehide',()=>urls.forEach(u=>URL.revokeObjectURL(u)),{once:true})
 el('.prints').innerHTML=labels.map((s,j)=>'<article><h3>'+s+'</h3><img src="'+urls[j]+'" alt="Engraved island lighthouse"><details><summary></summary><code>'+digest+'</code></details><div class="matrix"><div class="row head"><span>Observer</span><span>Your IP</span><span>Path</span></div>'+rows[j].map(([who,ip,path])=>'<div class="row '+(ip&&path?'both':'')+'"><b>'+who+'</b><span>'+(ip?'Yes':'—')+'</span><span>'+(path?'Yes':'—')+'</span></div>').join('')+'</div><div class="veil">Reveal who sees each clue</div></article>').join('')
 el('#identity').textContent='3 local copies · 1 digest'
 viable=true;el('[data-run]').removeAttribute('disabled');draw()
}
load().catch(()=>{el('#verdict').textContent='Invalid or missing image · Hold release';el('[data-run]').textContent='Image unavailable'})

import capture from '../evidence/public/ownership-nym.json'
import {exercise} from './transport/ownership'
el('[data-verify-now]').onclick=async()=>{
 open('<small>BEACON 103 &nbsp; / &nbsp; BSC TESTNET &nbsp; / &nbsp; SAVED NYM RESPONSE</small><h2>Who may load the image?</h2><div data-verify-result role="status">Checking the recorded result and two local files…</div>')
 const box=el('[data-verify-result]')
 try{
  if(capture.status!=='checked'||capture.block!==capture.repeat||capture.route!=='nym'||capture.chainWrites!==0)throw Error('Record mismatch')
  const replay=await exercise(capture.output,capture.height,url=>fetch('/'+url.split('/').pop(),{redirect:'error',cache:'no-store'}),()=>{})
  if(replay.counts.join(',')!==capture.counts.join(',')||replay.img.size!==capture.imageBytes)throw Error('Failed control')
  box.innerHTML='<p>Same token. One simulated transfer. Only the owner can trigger the file reads in this viewer.</p><div class="lanes">'+['Before transfer','Former owner','New owner'].map((s,i)=>'<div><b>'+s+'</b><strong>'+replay.counts[i]+'</strong>'+(i===1?'Files skipped':'JSON + PNG')+'</div>').join('')+'</div><p><b>Local replay matched.</b> The saved Nym run took '+(capture.elapsed/1000).toFixed(1)+' s at block '+Number(capture.height)+'. The block hash matched on both reads.</p><p>One unsigned eth_call simulated the transfer. No token moved. Counts measure requests in the client. The image itself is public.</p><button id="connect">Try Nym live ↗</button>'
  box.dataset.state='measured'
  el('#connect').onclick=()=>{dialog.close();el('[data-live]').click()}
 }catch{box.textContent='Hold · The saved response or file did not match.'}
}
