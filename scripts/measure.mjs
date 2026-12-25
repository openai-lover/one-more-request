import {build,preview} from 'vite'
import {chromium} from 'playwright'
import {writeFileSync,mkdtempSync,readFileSync,readdirSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {createHash} from 'node:crypto'
const outDir=mkdtempSync(tmpdir()+'/beacon-'),config={configFile:false,build:{rollupOptions:{input:'lab.html'},outDir},preview:{port:4883,host:'127.0.0.1',strictPort:true,headers:{'Referrer-Policy':'no-referrer'}}}
await build(config)
const hash=createHash('sha256').update(readFileSync(outDir+'/assets/'+readdirSync(outDir+'/assets')[0])).digest('hex')
const server=await preview(config),b=await chromium.launch({channel:'chrome'}),p={},rows=[],startedAt=new Date(),control=[]
for(const route of ['Nym','Direct']){
 const page=p[route]=await b.newPage()
 await page.goto('http://127.0.0.1:4883/lab.html')
 await page.waitForFunction(()=>!!window.trial)
}
const trial=(r,s)=>p[r].evaluate(([r,s])=>window.trial(r,s),[r,s])
const first=await trial('Nym','setup')
console.log(first)
let stop=first.result!=='success'
const record=()=>{writeFileSync('evidence/timing.csv','pair,first,route,stage,result,ms,utc,roundMs\n'+rows.map(x=>x.join(',')).join('\n')+'\n')
writeFileSync('evidence/public/lab.json',JSON.stringify({startedAt,updated:new Date(),hash,chrome:b.version(),first,control,scope:'Isolated compatibility benchmark. Public RPC chain ID, pinned test metadata and PNG. No ownership proof, echo, collector or token transfer.'},null,2))}
for(let i=0;i<=30;i++){
 const order=i%2?['Nym','Direct']:['Direct','Nym']
 for(const route of order){
 const start=Date.now(),batch=[]
 for(const stage of ['RPC','metadata','PNG']){
 const t=new Date().toISOString()
 const x=stop&&route==='Nym'?{result:'unattempted',ms:''}:await trial(route,stage)
 if(route==='Nym'&&x.result==='timeout')stop=true
 batch.push([i,order[0],route,stage,x.result,x.ms,t])
 }
 const elapsed=Date.now()-start
 for(const row of batch) (i?rows:control).push([...row,elapsed])
 console.log(i,route,batch.map(x=>x[4]+':'+x[5]).join(' '));record()
 }}
if(!stop){control.push(await trial('Nym','stop'));record()}
await b.close();server.httpServer.close()
