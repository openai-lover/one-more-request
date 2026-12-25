import {createHash} from 'node:crypto'

// Check local consistency only. Neither a control nor a complete response attests an exit.
export function nodeRecord(run,rawReference){
 const monitor=run?.monitor
 if(!monitor)return 'inconclusive'
 if(monitor.blockedFetch>0||monitor.directDataHttp>0)return 'direct attempt'
 if(run.release!=='HOLD'||run.incomplete||monitor.sentinels!==2||!(monitor.bootstrap>0)||
   !(monitor.secureSockets>0)||monitor.afterDisconnectSockets!==0||monitor.blockedFetch!==0||
   monitor.directDataHttp!==0||run.windowMs!==5000)return 'inconclusive'
 if(run.referenceSha256!==createHash('sha256').update(rawReference).digest('hex'))return 'inconclusive'
 const ref=JSON.parse(rawReference)
 const order=['setup','chain','header','metadata','png','header-repeat','disconnect','fresh-host']
 if(run.steps?.length!==order.length||!run.steps.every((s,i)=>s.name===order[i]&&Number.isFinite(s.ms)&&s.ms>=0))return 'inconclusive'
 const [setup,network,before,m,p,after,stop,fresh]=run.steps
 if(setup.state!=='ready'||network.chain!==97||stop.state!=='shutdown'||fresh.state!=='shutdown'||
    fresh.category!=='closed transport'||fresh.response!==false)return 'inconclusive'
 const pinned=ref.direct.blocks[0]
 if(pinned.originalHash!=='matched'||[before,after].some(s=>s.height!==pinned.height||s.hash!==pinned.hash))return 'inconclusive'
 if(m.bytes!==ref.direct.fixture.metadataBytes||m.sha256!==ref.local.metadataSha256||
    p.bytes!==ref.direct.fixture.pngBytes||p.sha256!==ref.local.pngSha256)return 'inconclusive'
 return 'consistent'
}
