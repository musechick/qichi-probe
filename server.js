console.log('qichi-probe booting PORT='+(process.env.PORT||''));
const http=require('http');
const targets=['https://www.musechick.cv','https://siteglade.com','https://botkeep.cloud'];
async function probe(url){const t=Date.now();try{const r=await fetch(url,{redirect:'follow',signal:AbortSignal.timeout(10000),headers:{'user-agent':'qichi-probe/1.0'}});await r.arrayBuffer().catch(()=>{});return{url,ok:r.ok,status:r.status,ms:Date.now()-t};}catch(e){return{url,ok:false,status:null,ms:Date.now()-t,error:String(e&&e.message||e)};}}
async function run(){const results=await Promise.all(targets.map(probe));const out={service:'qichi-probe',checked_at:new Date().toISOString(),all_ok:results.every(r=>r.ok),results};console.log(JSON.stringify(out));return out;}
async function handler(req,res){if(req.url==='/healthz'){res.writeHead(200,{'content-type':'application/json'});return res.end(JSON.stringify({ok:true}));}const out=await run();res.writeHead(out.all_ok?200:502,{'content-type':'application/json; charset=utf-8','cache-control':'no-store'});res.end(JSON.stringify(out,null,2));}
const ports=[...new Set([8080,Number(process.env.PORT)||8080])];
ports.forEach(p=>http.createServer(handler).listen(p,'0.0.0.0',()=>console.log('qichi-probe listening on '+p)));
run();setInterval(run,300000);
