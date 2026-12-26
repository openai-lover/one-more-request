import solc from 'solc'
import {readFileSync,writeFileSync} from 'node:fs'
const src=Object.fromEntries(['Beacon.sol','Session.sol'].map(s=>[s,{content:readFileSync('contracts/'+s,'utf8')}]))
const result=JSON.parse(solc.compile(JSON.stringify({language:'Solidity',sources:src,settings:{evmVersion:'cancun',optimizer:{enabled:true,runs:200},outputSelection:{'*':{'*':['evm.bytecode.object']}}}}),{import:f=>({contents:readFileSync('node_modules/'+f,'utf8')})}))
if(result.errors?.some(e=>e.severity==='error'))throw Error(result.errors.map(e=>e.formattedMessage).join('\n'))
const f='src/transport/session.json', data='0x'+result.contracts['Session.sol'].Session.evm.bytecode.object
const s=JSON.stringify({compiler:solc.version(),data})+'\n'
if(process.argv.includes('--record'))writeFileSync(f,s)
if(readFileSync(f,'utf8')!==s)throw Error('Regenerated image differs')
console.log('Beacon transfer session matches',data.length/2-1,'bytes')
