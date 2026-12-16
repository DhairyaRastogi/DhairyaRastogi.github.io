import {DurableObject} from 'cloudflare:workers';
import {initialise,schedule,throttle} from './calendar.mjs';
const reply=(obj,status=200)=>Response.json(obj,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
async function hash(s){return new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))}
export class Diary extends DurableObject{
 constructor(ctx,env){super(ctx,env);this.db=ctx.storage.sql;initialise(this.db)}
 async fetch(req){
  const {data,admin,rateKey,ownerAction}=await req.json();
  if(!admin&&ownerAction&&!throttle(this.db,rateKey+'-auth',12,Date.now()))return reply({error:'Try again later.'},429);
  if(data.op==='request'&&!throttle(this.db,rateKey+'-request',10,Date.now()))return reply({error:'Please contact Puja directly.'},429);
  const result=this.ctx.storage.transactionSync(()=>schedule(this.db,data,admin));
  return reply(result,result.status||200);
 }
}
export default {
 async fetch(request,env){
  const url=new URL(request.url);
  if(url.pathname!=='/api/diary')return env.ASSETS.fetch(request);
  if(!env.PUJA_OWNER_KEY||env.PUJA_OWNER_KEY.length<32)return reply({error:'Please contact Puja while scheduling is being set up.'},503);
  if(request.method!=='POST'||request.headers.get('Origin')!==url.origin||!request.headers.get('Content-Type')?.startsWith('application/json'))return reply({error:'Invalid request.'},403);
  if(+(request.headers.get('Content-Length')||0)>4096)return reply({error:'Request too large.'},413);
  let data;
  try{const raw=await request.text();if(raw.length>4096)throw Error();data=JSON.parse(raw);if(!data||typeof data.op!=='string')throw Error()}catch{return reply({error:'Invalid request.'},400)}
  const ownerAction=!['times','request'].includes(data.op);
  const supplied=request.headers.get('Authorization')||'';
  const admin=ownerAction&&crypto.subtle.timingSafeEqual(await hash(supplied),await hash('Bearer '+env.PUJA_OWNER_KEY));
  const rateKey=[...await hash(env.PUJA_OWNER_KEY+'|'+(request.headers.get('CF-Connecting-IP')||'local'))].slice(0,16).join('.');
  const obj=env.DIARY.get(env.DIARY.idFromName('puja-shared'));
  return obj.fetch('https://diary.local/',{method:'POST',body:JSON.stringify({admin,ownerAction,rateKey,data})});
 }
};
