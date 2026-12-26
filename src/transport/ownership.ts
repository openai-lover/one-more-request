import {validate} from './png.ts'
const root='https://raw.githubusercontent.com/openai-lover/one-more-request/8b50823944ab1930414e3c7186984c71f8ede65f/public/'
const sha='6f5750628a82b5ccabae8a8de882c365425f9f2358912fdd98bd934d27da0f28'
type Get=(url:string)=>Promise<Response>
export async function ownership(raw:string,height:string){
 if(!/^0x[0-9a-f]{512}$/.test(raw)||!/^0x[0-9a-f]+$/.test(height))throw Error('Unexpected result')
 const w=raw.substring(2).match(/.{64}/g)!
 const urlHash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(root+'metadata.json'))),b=>b.toString(16).padStart(2,'0')).join('')
 if([97n,BigInt(height),103n,1n,0n,1n].some((n,i)=>BigInt('0x'+w[i])!==n)||w[6]!==urlHash||w[7]!==sha)throw Error('Transfer or asset mismatch')
 return w.slice(3,6).map(s=>BigInt('0x'+s)===1n)
}
export async function exercise(raw:string,height:string,get:Get,report:(s:string)=>void){
 const permitted=await ownership(raw,height),counts:number[]=[]
 let img:Blob|undefined
 for(const [i,allow] of permitted.entries()){
  img=undefined
  counts.push(0)
  const read=(path:string)=>{counts[i]++;return get(root+path)}
  report(['Before transfer · Checking both files…','Former owner · No files requested','New owner · Verifying both files…'][i])
  if(!allow)continue
  const m=await read('metadata.json'), info=await m.json()
  if(!m.ok||m.redirected||info.sha256!==sha||info.image!=='probe.png')throw Error('Metadata mismatch')
  img=await validate(await read('probe.png'),sha)
 }
 if(!img||counts.join(',')!=='2,0,2')throw Error('Asset request audit incomplete')
 return {img,counts}
}
