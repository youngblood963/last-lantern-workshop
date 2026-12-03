import {digest,maxSaveBytes,recoveryPattern,saveEndpoint,validateCloudState} from '../../neon-in-the-snow/devtest/cloud-state.mjs';
const origin='https://lastlanternworkshop.com';
const headers={'Cache-Control':'no-store, private','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'};
const json=(value,status=200)=>Response.json(value,{status,headers});
const error=(message,status)=>json({error:message},status);

async function body(request){
 const reader=request.body?.getReader();
 if(!reader)throw Error('A save is required.');
 const decoder=new TextDecoder('utf-8',{fatal:true});
 let size=0,text='';
 try{
  for(;;){
   const {done,value}=await reader.read();
   if(done)break;
   size+=value.byteLength;
   if(size>maxSaveBytes+128){await reader.cancel();throw Error('The save is too large.');}
   text+=decoder.decode(value,{stream:true});
  }
  return JSON.parse(text+decoder.decode());
 }finally{reader.releaseLock();}
}
function result(row){return {revision:row.revision,savedAt:row.saved_at,state:JSON.parse(row.payload)};}

export default {
 async fetch(request,env){
  const url=new URL(request.url);
  if(url.origin!==origin||url.pathname!==saveEndpoint||url.search)return error('Not found.',404);
  if(!['GET','PUT'].includes(request.method))return error('Method unavailable.',405);
  if(request.headers.get('Sec-Fetch-Site')==='cross-site'||
     (request.headers.has('Origin')&&request.headers.get('Origin')!==origin))return error('Origin unavailable.',403);
  const token=request.headers.get('Authorization')?.match(/^Bearer ([a-f0-9]{64})$/)?.[1];
  if(!recoveryPattern.test(token||''))return error('Invalid recovery credential.',401);
  try{
   const source=request.headers.get('CF-Connecting-IP')||'local';
   if(!(await env.NEON_REQUESTS.limit({key:source})).success)return error('Cloud saves are busy. Try again shortly.',429);
   const id=await digest('llw.neon.devtest.v1:'+token),db=env.NEON_SAVES;
   const current=()=>db.prepare('SELECT revision,saved_at,payload FROM neon_devtest_saves WHERE recovery_digest=?').bind(id).first();
   if(request.method==='GET'){
    const row=await current();
    return row?json(result(row)):error('This recovery link has no cloud save.',404);
   }
   if(!/^application\/json(?:;|$)/i.test(request.headers.get('Content-Type')||''))return error('JSON required.',415);
   let revision,payload;
   try{
    const data=await body(request);
    revision=data.revision;
    if(!Number.isSafeInteger(revision)||revision<0||revision>=Number.MAX_SAFE_INTEGER)throw Error('Invalid revision.');
    payload=validateCloudState(data.state);
   }catch{return error('The mall save or revision is invalid.',400);}
   if(revision===0&&!(await env.NEON_CREATES.limit({key:source})).success)
    return error('Too many new cloud saves. Try again shortly.',429);
   const now=Date.now();
   const written=revision===0
    ?await db.prepare('INSERT INTO neon_devtest_saves VALUES(?,1,?,?) ON CONFLICT DO NOTHING RETURNING revision,saved_at').bind(id,now,payload).first()
    :await db.prepare('UPDATE neon_devtest_saves SET revision=revision+1,saved_at=?,payload=? WHERE recovery_digest=? AND revision=? RETURNING revision,saved_at').bind(now,payload,id,revision).first();
   if(written)return json({revision:written.revision,savedAt:written.saved_at},revision===0?201:200);
   const row=await current();
   if(!row)return error('This recovery link has no cloud save.',404);
   // A response may have been lost after the write committed.
   if(row.revision===revision+1&&row.payload===payload)return json({revision:row.revision,savedAt:row.saved_at});
   return json(result(row),409);
  }catch{return error('Cloud saves are temporarily unavailable.',503);}
 }
};
