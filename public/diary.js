(()=>{
const $=id=>document.getElementById(id);
if(!$('planner'))return;
const world=$('planner').dataset.version==='world',preview=location.protocol==='file:';
const region=$('pricing'),kind=$('service'),zone=$('zone-choice'),days=$('dayGrid'),slots=$('slotList'),form=$('enquire');
const india='Asia/Kolkata',day=86400000;
let rows=[],month='',date='',picked=null,mode='loading',pending=false;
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
 const amount=Number(r.dataset[kind.value]);
 return {label:s.textContent,market:r.textContent,fee:r.dataset.currency+' '+amount.toLocaleString('en-IN')};
}
const button=(root,title,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=title;b.onclick=fn;root.append(b);return b};
function reset(){picked=null;form.hidden=true;$('statusMessage').textContent='';$('chatRequest').removeAttribute('href');$('consent').checked=false}
function choose(s,b){
 reset();picked=s;
 for(const node of slots.children)node.setAttribute('aria-pressed',String(node===b));
 const d=details(),times=[s.first,s.second].filter(Boolean);
 const when=times.map(t=>full(t,zone.value)).join(' · ');
 $('myTimes').textContent=when;
 $('delhiTimes').textContent=world?'New Delhi · '+times.map(t=>full(t,india)).join(' · '):s.second?'Both appointments are in India Standard Time. Follow-ups are arranged separately.':'India Standard Time';
 $('requestTitle').textContent=d.label+' · '+d.fee+(world?' estimate':'');
 const msg=mode==='live'?'Hello Puja, could you confirm '+d.label+' for '+when+' ('+zone.value+')? My region is '+d.market+'. Please confirm the fee and arrangements.':'Hello Puja, could you suggest a time for '+d.label+'? My time zone is '+zone.value+' and my region is '+d.market+'.';
 $('chatRequest').href='https://wa.me/919818939687?text='+encodeURIComponent(msg);
 $('requestFields').hidden=mode!=='live';$('previewNote').hidden=mode==='live';form.hidden=false;
}
function renderDay(){
 reset();slots.replaceChildren();
 for(const b of days.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.date===date));
 $('dayTitle').textContent=date?format(Date.parse(date+'T12:00Z'),'UTC',{weekday:'long',month:'long',day:'numeric'}):'No times this month';
 if(!date)return;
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
  const b=button(days,n,()=>{date=d;renderDay()});b.dataset.date=d;b.disabled=!dates.has(d);
  if(n===1)b.style.gridColumnStart=(new Date(pivot).getUTCDay()+6)%7+1;
  b.setAttribute('aria-label',format(Date.parse(d+'T12:00Z'),'UTC',{dateStyle:'full'})+(b.disabled?', unavailable':', select'));
  if(!date&&!b.disabled)date=d;
 }
 const d=details();
 $('priceShown').textContent=d.fee+(world?' estimate':'');
 $('sessionLength').textContent=kind.value==='rtt'?'Five parts · two 2-hour appointments, a 21-day recording and two 30-minute follow-ups.':kind.value==='meditation'?'30 minutes · Guided online practice':'60 minutes · Private online conversation';
 $('rttHint').hidden=kind.value!=='rtt';
 renderDay();
}
function sample(){
 const result=[];
 for(let i=2;i<=29;i++){
  const date=iso(Date.now()+i*day,india),wk=new Date(date+'T12:00Z').getUTCDay();
  if(!wk||wk===6)continue;
  const start=h=>Date.parse(date+'T'+h+':00+05:30');
  const add=(kind,h,second=0)=>result.push({id:'sample-'+result.length,kind,first:start(h),second});
  if(wk===2||wk===4)add('coaching','08:00');
  add('coaching','10:00');add('meditation','12:00');
  if(wk===1)add('rtt','13:30',start('13:30')+2*day);
  add('coaching','17:30');
 }
 return result;
}
async function api(body){
 const r=await fetch('/api/diary',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),cache:'no-store'});
 if(!r.headers.get('content-type')?.includes('application/json'))throw Error('Calendar offline. Please ask Puja directly.');
 const data=await r.json();if(!r.ok)throw Error(data.error||'Please try later.');return data;
}
async function load(){
 rows=[];mode='loading';$('availability').textContent='Checking times…';$('planner').hidden=false;draw(true);
 try{
  if(preview){rows=sample();mode='sample';$('availability').textContent='Preview only · These are sample dates. No appointments are reserved here.'}
  else{
   const data=await api({op:'times'});rows=data.slots;mode='live';
   $('availability').textContent=rows.length?'Choose a highlighted day. Puja confirms your request personally.':'No times are published yet. Ask Puja about a suitable date.';
  }
 }catch{mode='offline';$('availability').textContent='Live availability is not connected here. Request a time directly from Puja.'}
 draw(true);
}
$('before').onclick=()=>{month=shift(month,-1);draw()};
$('after').onclick=()=>{month=shift(month,1);draw()};
for(const c of [region,kind,zone])c.onchange=()=>{draw(true);$('done').textContent=''};
$('reloadTimes').onclick=()=>{if(!pending)load()};
form.onsubmit=async e=>{
 e.preventDefault();if(!picked||mode!=='live'||pending)return;
 const d=details(),s=picked,z=zone.value;
 pending=true;$('submitRequest').disabled=true;
 try{
  await api({op:'request',id:s.id,kind:s.kind,first:s.first,second:s.second,email:$('requestEmail').value,zone:z,market:region.value,consent:$('consent').checked});
  $('done').textContent='Request received for '+d.label+' · '+full(s.first,z)+'. Wait for Puja’s confirmation before making plans. No payment was taken.';form.reset();reset();$('done').focus();
 }catch(err){$('statusMessage').textContent=err.message+' Refresh before requesting again.'}
 finally{pending=false;$('submitRequest').disabled=false}
};
load();
})();
