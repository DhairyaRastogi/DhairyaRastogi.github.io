(()=>{
const el=id=>document.getElementById(id),text=t=>el('feedback').textContent=t;
let key='',busy=false,timeout;
if(location.hostname.endsWith('.github.io')){el('login').hidden=true;text('Website preview only. Use the secure scheduling deployment to manage appointments.');return}
const names={coaching:'Coaching',meditation:'Meditation',private:'Private follow-up',rtt:'RTT'};
const when=(s,z='Asia/Kolkata')=>[s.first,s.second].filter(Boolean).map(t=>new Intl.DateTimeFormat('en-GB',{timeZone:z,weekday:'short',day:'numeric',month:'short',year:'numeric',hour:'numeric',minute:'2-digit',hour12:true,timeZoneName:'short'}).format(t)).join(' + ');
function clear(){key='';el('key').value='';el('login').hidden=false;el('office').hidden=true;el('inventory').replaceChildren();el('queue').replaceChildren();text('Signed out.');clearTimeout(timeout)}
function line(root,heading,sub){
 const div=document.createElement('div'),p=document.createElement('p'),b=document.createElement('strong'),actions=document.createElement('div');
 div.className='ownerRow';b.textContent=heading;p.textContent=sub;div.append(b,p,actions);root.append(div);return actions;
}
function button(root,label,op,id){
 const b=document.createElement('button');b.type='button';b.textContent=label;b.className='textlink';
 b.onclick=()=>{if(confirm(label+'? This action does not send an email.'))call({op,id})};root.append(b);
}
function show({slots,requests}){
 const q=el('queue'),inv=el('inventory');q.replaceChildren();inv.replaceChildren();
 for(const r of requests){
  const s=slots.find(s=>s.id===r.slot);if(!s)continue;
  const actions=line(q,names[s.kind]+' · '+r.state+' · '+r.market+' · '+r.email,when(s)+' / Client time '+when(s,r.zone));
  const a=document.createElement('a');a.textContent='Reply';a.className='textlink';
  a.href='mailto:'+r.email+'?subject=Private%20appointment&body='+encodeURIComponent('Hello,\n\nRegarding your requested time of '+when(s,r.zone)+' ('+when(s)+' in Delhi).\n\n');actions.append(a);
  if(r.state==='pending'){button(actions,'Confirm','confirm',r.id);button(actions,'Dismiss request','decline',r.id)}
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
  const res=await fetch('/api/diary',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+key},body:JSON.stringify(data),cache:'no-store'});
  if(!res.headers.get('content-type')?.includes('json'))throw Error('The secure scheduling service is not connected.');
  const body=await res.json();if(!key||current!==key)return;
  if(!res.ok){if(res.status===401)clear();throw Error(body.error)}
  if(!body.requests)throw Error('Access denied.');
  el('login').hidden=true;el('office').hidden=false;show(body);
  if(data.op==='add'){el('first').value='';el('second').value=''}
  text('Calendar updated.');clearTimeout(timeout);timeout=setTimeout(clear,15*60000);
 }catch(e){text(e.message)}finally{busy=false}
}
el('login').onsubmit=e=>{e.preventDefault();key=el('key').value;el('key').value='';call({op:'list'})};
el('copyText').onclick=async()=>{
 try{await navigator.clipboard.writeText(el('replyText').value);el('copied').textContent=' Copied.'}
 catch{el('replyText').select();el('copied').textContent=' Text selected. Use Copy.'}
};
el('type').onchange=()=>{const kind=el('type').value;el('secondRow').hidden=kind!=='rtt';el('second').required=kind==='rtt';el('publish').textContent=kind==='private'?'Block time':'Publish time'};
el('create').onsubmit=e=>{e.preventDefault();const t=id=>Date.parse(el(id).value+':00+05:30');call({op:'add',kind:el('type').value,first:t('first'),second:el('type').value==='rtt'?t('second'):0})};
el('reload').onclick=()=>call({op:'list'});el('logout').onclick=clear;
window.addEventListener('pagehide',clear);
})();
