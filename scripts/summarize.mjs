import {readFileSync,writeFileSync} from 'node:fs'
const rows=readFileSync('evidence/timing.csv','utf8').trim().split('\n').slice(1).map(x=>x.split(','))
function stats(set,index){
 const s=set.filter(x=>x[4]==='success').map(x=>Number(x[index])).sort((a,b)=>a-b),n=s.length
 return {attempted:set.filter(x=>x[4]!=='unattempted').length,ok:n,missing:set.filter(x=>x[4]==='unattempted').length,median:n?(s[(n-1)>>1]+s[n>>1])/2:null,p95:s[Math.ceil(n*.95)-1]??null}
}
let result={}
for(const route of ['Direct','Nym']){
 const r=rows.filter(x=>x[2]===route)
 const stages=Object.fromEntries(['RPC','metadata','PNG'].map(s=>[s,stats(r.filter(x=>x[3]===s),5)]))
 const all=r.filter(x=>x[3]==='PNG').map(x=>{let batch=r.filter(y=>y[0]===x[0]);return batch.length===3&&batch.every(y=>y[4]==='success')?x:[...x.slice(0,4),'incomplete']})
 result[route]={...stages,batch:stats(all,7)}
}
console.log(result)
writeFileSync('evidence/run.json',JSON.stringify(result,null,2))
