(()=>{
const $=id=>document.getElementById(id);
if(!$('planner'))return;
const world=$('planner').dataset.version==='world';
const region=$('pricing'),kind=$('service'),zone=$('zone-choice'),days=$('dayGrid'),slots=$('slotList'),form=$('enquire');
const india='Asia/Kolkata',day=86400000;
let generation=0,rows=[],month='',date='',picked=null,mode='loading',pending=false;
const format=(t,z,opts)=>new Intl.DateTimeFormat('en-GB',{timeZone:z,...opts}).format(t);
const full=(t,z)=>format(t,z,{weekday:'short',day:'numeric',month:'short',year:'numeric',hour:'numeric',minute:'2-digit',hour12:true,timeZoneName:'short'});
function iso(t,z){return new Intl.DateTimeFormat('sv-SE',{timeZone:z,year:'numeric',month:'2-digit',day:'2-digit'}).format(t)}
function localMonth(t){return iso(t,zone.value).slice(0,7)}
function shift(m,n){return new Date(Date.UTC(+m.slice(0,4),+m.slice(5,7)-1+n,1)).toISOString().slice(0,7)}
const local=world?Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC':india;
zone.add(new Option(world?'My device · '+local.replaceAll('_',' '):'India · IST',local,true,true));
if(world){
 const available=Intl.supportedValuesOf?.('timeZone')||[];
 for(const z of [...new Set([...available,'UTC',india,'America/New_York','America/Los_Angeles','America/Toronto','Europe/London','Europe/Paris','Asia/Dubai','Asia/Singapore','Australia/Sydney','Pacific/Auckland','Africa/Johannesburg'])].sort())
 if(z!==local)zone.add(new Option(z.replaceAll('_',' '),z));
}
const query=new URLSearchParams(location.search);
if([...kind.options].some(o=>o.value===query.get('session')))kind.value=query.get('session');
if([...region.options].some(o=>o.value===query.get('region')))region.value=query.get('region');
function details(){
 const r=region.selectedOptions[0],s=kind.selectedOptions[0];
 if(!region.value)return {label:s.textContent,market:"",fee:"Select a region"};
 const amount=Number(r.dataset[kind.value]);
 return {label:s.textContent,market:r.textContent,fee:r.dataset.currency+' '+amount.toLocaleString('en-IN')};
}
const button=(root,title,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=title;b.onclick=fn;root.append(b);return b};
function reset(){picked=null;form.hidden=true;$('statusMessage').textContent='';$('chatRequest').removeAttribute('href');$('consent').checked=false}
function choose(s,b){
 if(pending)return;
 if(!region.value){region.focus();return}
 $('done').textContent='';$('save-request').hidden=true;
 reset();picked=s;
 for(const node of slots.children)node.setAttribute('aria-pressed',String(node===b));
 const d=details(),times=[s.first,s.second].filter(Boolean);
 const when=times.map(t=>full(t,zone.value)).join(' · ');
 $('myTimes').textContent=when;
 $('delhiTimes').textContent=world?'New Delhi · '+times.map(t=>full(t,india)).join(' · '):s.second?'Both appointments are in India Standard Time. Follow-ups are arranged separately.':'India Standard Time';
 $('requestTitle').textContent=d.label+' · '+d.fee+(world&&region.value?' estimate':'');
 const msg='Hello Puja, could you confirm availability for '+full(s.first,zone.value)+' ('+zone.value+')?';
 $('chatRequest').href='https://wa.me/919818939687?text='+encodeURIComponent(msg);
 $('requestFields').hidden=false;form.hidden=false;form.querySelector?.('h2')?.focus();
}
function renderDay(){
 reset();slots.replaceChildren();
 for(const b of days.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.date===date));
 $('dayTitle').textContent=date?format(Date.parse(date+'T12:00Z'),'UTC',{weekday:'long',month:'long',day:'numeric'}):'No times this month';
 if(!date||!region.value)return;
 for(const s of rows.filter(r=>r.kind===kind.value&&iso(r.first,zone.value)===date)){
  const end=s.first+({rtt:120,coaching:60,meditation:30}[s.kind])*60000;
  const time=t=>format(t,zone.value,{hour:'numeric',minute:'2-digit',hour12:true});
  const b=button(slots,time(s.first)+' – '+time(end)+(iso(end,zone.value)!==date?' (+1 day)':''),()=>choose(s,b));
  if(s.second){const small=document.createElement('small');small.textContent='Then hypnosis · '+full(s.second,zone.value)+' · 2 hours';b.append(small)}
  b.setAttribute('aria-pressed','false');
 }
}
function draw(first=false){
 const relevant=rows.filter(s=>s.kind===kind.value),dates=new Set(relevant.map(s=>iso(s.first,zone.value)));
 const now=localMonth(Date.now());
 if(first||!month)month=relevant.length?localMonth(relevant[0].first):now;
 if(month<now)month=now;
 const pivot=Date.parse(month+'-01T12:00Z');
 $('monthName').textContent=format(pivot,'UTC',{month:'long',year:'numeric'});
 $('before').disabled=month<=now;$('after').disabled=month>=shift(now,13);
 days.replaceChildren();date='';
 const total=new Date(Date.parse(shift(month,1)+'-01T12:00Z')-day).getUTCDate();
 for(let n=1;n<=total;n++){
  const d=month+'-'+String(n).padStart(2,'0');
  const b=button(days,n,()=>{date=d;renderDay();slots.children[0]?.focus?.()});b.dataset.date=d;b.disabled=!dates.has(d);
  if(n===1)b.className='starts-'+((new Date(pivot).getUTCDay()+6)%7+1);
  b.setAttribute('aria-label',format(Date.parse(d+'T12:00Z'),'UTC',{dateStyle:'full'})+(b.disabled?', unavailable':', select'));
  if(!date&&!b.disabled)date=d;
 }
 const d=details();
 const chooseRegion=world&&!region.value;
 const empty=relevant.length===0;
 $('month-view').hidden=empty||chooseRegion;
 $('reloadTimes').hidden=mode==='loading'||(mode==='live'&&chooseRegion);
 $('ask-alternative').hidden=mode==='loading'||(mode==='live'&&(!empty||chooseRegion));
 $('availability').textContent=mode==='loading'?'Checking availability…':mode==='offline'?'We couldn’t load the calendar. Try again or contact Puja directly.':chooseRegion?'Select a region to see the fee and local times.':empty?'No open times for this session at the moment. Ask Puja about a date that works for you.':date?'Choose a highlighted date, then a time. Puja confirms your request personally.':'No open dates in this month. Try another month.';
 $('priceShown').textContent=d.fee+(world&&region.value?' estimate':'');
 $('sessionLength').textContent=kind.value==='rtt'?'Five parts · two 2-hour appointments, a 21-day recording and two 30-minute follow-ups.':kind.value==='meditation'?'30 minutes · Guided online practice':'60 minutes · Private online conversation';
 $('rttHint').hidden=kind.value!=='rtt';
 renderDay();
}
async function api(body){
 const r=await fetch('/api/diary',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),cache:'no-store',signal:typeof AbortSignal!=='undefined'&&AbortSignal.timeout?AbortSignal.timeout(15000):undefined});
 if(!r.headers.get('content-type')?.includes('application/json'))throw Error('Calendar offline. Please ask Puja directly.');
 const data=await r.json();if(!r.ok)throw Object.assign(Error(data.error||'Please try later.'),{status:r.status});return data;
}
async function load(){
 const n=++generation;
 rows=[];mode='loading';$('planner').hidden=false;draw(true);
 try{
  const data=await api({op:'times'});
  if(n!==generation)return;
  if(!Array.isArray(data.slots))throw Error();
  rows=data.slots;mode='live';
 }catch{if(n!==generation)return;mode='offline'}
 draw(true);
}
$('before').onclick=()=>{month=shift(month,-1);draw()};
$('after').onclick=()=>{month=shift(month,1);draw()};
for(const c of [region,kind,zone])c.onchange=()=>{draw(true);$('done').textContent='';$('save-request').hidden=true};
$('reloadTimes').onclick=()=>{if(!pending)load()};
form.onsubmit=async e=>{
 e.preventDefault();if(!picked||mode!=='live'||pending)return;
 const d=details(),s=picked,z=zone.value;
 const fields=[region,kind,zone,$('requestEmail'),$('consent'),$('submitRequest'),$('reloadTimes')];
 pending=true;for(const field of fields)field.disabled=true;
 $('month-view').inert=true;
 $('statusMessage').textContent='Sending your request…';
 try{
  const ack=await api({op:'request',id:s.id,kind:s.kind,first:s.first,second:s.second,email:$('requestEmail').value,zone:z,market:region.value,consent:$('consent').checked,notice:'2026-12-16.1'});
  if(!ack.received||!ack.ticket)throw Error('Could not verify receipt.');
  const time=[s.first,s.second].filter(Boolean).map(t=>full(t,z)).join(' and ');
  const note='Request received · '+d.label+' · '+time+' ('+z+'). Reference '+ack.ticket+'. Puja will reply by email. Please wait for confirmation. No payment was taken.';
  const save=$('save-request');
  save.href='data:text/plain;charset=utf-8,'+encodeURIComponent(['Transform with Puja',note,d.fee+(world?' estimate':''),'Contact pujasharmaclient.queries@gmail.com'].join('\n'));
  save.hidden=false;
  $('done').textContent=note;form.reset();reset();$('done').focus();
 }catch(err){
  if(err.status===409){
   await load();
   $('done').textContent='That time is no longer available. We’ve refreshed the calendar. Choose another time or ask Puja for help.';
   $('done').focus();
  }else{
   $('statusMessage').textContent=err.status===400?'Please check your email and consent, then try again.':err.status===429?'Please try again later or contact Puja directly.':'We couldn’t verify your request. Refresh the times or ask Puja directly by email. No payment was taken.';
  }
  $('statusMessage').setAttribute('role','alert');
 }finally{pending=false;for(const field of fields)field.disabled=false;$('month-view').inert=false}
};
load();
window.addEventListener('pagehide',()=>{
 $('requestEmail').value='';$('consent').checked=false;$('done').textContent='';
 $('save-request').hidden=true;$('save-request').removeAttribute('href');
});
window.addEventListener('pageshow',e=>{if(e.persisted&&!pending)load()});
})();
