export async function validate(r:Response,expected:string){
 if(r.status!==200||r.redirected||r.headers.get('content-type')?.split(';')[0]!=='image/png')throw Error('invalid response')
 const arr=await r.arrayBuffer(), bytes=new Uint8Array(arr),v=new DataView(arr)
 if(bytes.length<33||bytes.length>500000||bytes.slice(0,8).join()!=='137,80,78,71,13,10,26,10'||v.getUint32(12)!==0x49484452||![16,20].every(i=>v.getUint32(i)>0&&v.getUint32(i)<=1024)) throw Error('invalid PNG')
 const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',arr)),a=>a.toString(16).padStart(2,'0')).join('')
 if(digest!==expected)throw Error('invalid hash')
 return new Blob([arr],{type:'image/png'})
}
