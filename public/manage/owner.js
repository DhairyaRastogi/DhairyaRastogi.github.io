(()=>{
const el=id=>document.getElementById(id),text=t=>el('feedback').textContent=t;
let key='',busy=false,timeout;
if(location.hostname.endsWith('.github.io')){el('login').hidden=true;text('Website preview only. Use the secure scheduling deployment to manage appointments.');return}
const names={coaching:'Coaching',meditation:'Meditation',private:'Private follow-up',rtt:'RTT'};
const when=(s,z='Asia/Kolkata')=>[s.first,s.second].filter(Boolean).map(t=>new Intl.DateTimeFormat('en-GB',{timeZone:z,weekday:'short',day:'numeric',month:'short',year:'numeric',hour:'numeric',minute:'2-digit',hour12:true,timeZoneName:'short'}).format(t)).join(' + ');
function clear(){key='';el('key').value='';el('login').hidden=false;el('office').hidden=true;el('inventory').replaceChildren();el('queue').replaceChildren();el('cases').replaceChildren();text('Signed out.');clearTimeout(timeout)}
function line(root,heading,sub){
 const div=document.createElement('div'),p=document.createElement('p'),b=document.createElement('strong'),actions=document.createElement('div');
 div.className='ownerRow';b.textContent=heading;p.textContent=sub;div.append(b,p,actions);root.append(div);return actions;
}
function button(root,label,op,id){
 const b=document.createElement('button');b.type='button';b.textContent=label;b.className='textlink';
 b.onclick=()=>{if(confirm(label+'? This action does not send an email.'))call({op,id})};root.append(b);
}
function show({slots,requests,cases=[]}){
 const area=el('cases');area.replaceChildren();
 const topics={withdraw:'Withdraw from contract',cancel:'Cancel',move:'Reschedule',refund:'Refund',privacy:'Privacy request',complaint:'Complaint',access:'Accessibility'};
 for(const c of cases){
  const stamp=new Date(c.created).toISOString();
  const title=topics[c.kind]+' · '+c.email;
  const info=[stamp,c.id,c.client,c.reference].filter(Boolean).join(' · ');
  const actions=line(area,title,info);
  const a=document.createElement('a');a.className='textlink';a.textContent='Draft acknowledgement';
  const reply=['We received your notice on '+stamp+'.','Reference '+c.id,topics[c.kind],c.client,c.reference,'Please keep this copy. We will follow up separately.'].filter(Boolean).join('\n');
  a.href='mailto:'+c.email+'?subject=Your%20request&body='+encodeURIComponent(reply);actions.append(a);
  button(actions,'Close and delete','resolve',c.id);
 }
 if(!cases.length)area.textContent='No open support notices.';

 const q=el('queue'),inv=el('inventory');q.replaceChildren();inv.replaceChildren();
 for(const r of requests){
  const s=slots.find(s=>s.id===r.slot);if(!s)continue;
  const actions=line(q,r.id.slice(0,13)+' · '+names[s.kind]+' · '+r.state+' · '+r.market+' · '+r.email+' · '+(r.notice?'Consent '+r.notice+' on '+new Date(r.created).toISOString():'Prior request · verify consent'),when(s)+' / Client time '+when(s,r.zone));
  const a=document.createElement('a');a.textContent=r.state==='confirmed'?'Draft confirmation':'Reply';a.className='textlink';
  const message=['Hello,','',r.state==='confirmed'?'I’ve reserved the following time for you.':'I received your request for the following time.',when(s,r.zone)+' ('+r.zone+')','New Delhi · '+when(s),'Reference '+r.id.slice(0,13),'', 'Changes or questions · '+location.origin+(r.market==='IN'?'/':'/international/')+'help/', '', 'Warmly,','Puja Sharma'].join('\n');
  a.href='mailto:'+r.email+'?subject=Private%20appointment&body='+encodeURIComponent(message);
  actions.append(a);
  if(r.state==='pending'){button(actions,'Reserve time','confirm',r.id);button(actions,'Dismiss request','decline',r.id)}
  else button(actions,'Cancel and keep blocked','cancel',r.id);
 }
 for(const s of slots){
  const req=requests.some(x=>x.slot===s.id);
  const label=s.held?'Reserved':s.first<Date.now()+86400000?'Closed to new requests':'Published';
  const actions=line(inv,names[s.kind]+' · '+label,when(s));
  if(!req){
   if(s.kind!=='private')button(actions,s.held?'Reopen':'Block',s.held?'reopen':'hold',s.id);
   button(actions,'Remove','remove',s.id);
  }
 }
 if(!q.children.length)q.textContent='No requests yet.';
 if(!inv.children.length)inv.textContent='Add your first time above.';
}
async function call(data){
 if(busy)return;
 busy=true;const current=key;text('Updating…');
 try{
  const res=await fetch('/api/diary',{method:'POST',signal:typeof AbortSignal!=='undefined'&&AbortSignal.timeout?AbortSignal.timeout(15000):undefined,headers:{'Content-Type':'application/json',Authorization:'Bearer '+key},body:JSON.stringify(data),cache:'no-store'});
  if(!res.headers.get('content-type')?.includes('json'))throw Error('The secure scheduling service is not connected.');
  const body=await res.json();if(!key||current!==key)return;
  if(!res.ok){if(res.status===401)clear();throw Error(body.error)}
  if(!body.requests)throw Error('Access denied.');
  el('login').hidden=true;el('office').hidden=false;show(body);
  if(data.op==='add'){el('first').value='';el('second').value=''}
  text(data.op==='confirm'?'Time reserved. Use Draft confirmation to email your client.':'Calendar updated.');clearTimeout(timeout);timeout=setTimeout(clear,15*60000);
 }catch(e){text(e.message)}finally{busy=false}
}
el('login').onsubmit=e=>{e.preventDefault();key=el('key').value;el('key').value='';call({op:'list'})};
el('copyText').onclick=async()=>{
 try{await navigator.clipboard.writeText(el('replyText').value);el('copied').textContent=' Copied.'}
 catch{el('replyText').select();el('copied').textContent=' Text selected. Use Copy.'}
};
el('type').onchange=()=>{const kind=el('type').value;el('secondRow').hidden=kind!=='rtt';el('second').required=kind==='rtt';el('publish').textContent=kind==='private'?'Block time':'Publish time'};
el('create').onsubmit=e=>{e.preventDefault();const t=id=>Date.parse(el(id).value+'+05:30');call({op:'add',kind:el('type').value,first:t('first'),second:el('type').value==='rtt'?t('second'):0})};
el('reload').onclick=()=>call({op:'list'});el('logout').onclick=clear;
window.addEventListener('pagehide',clear);
})();
