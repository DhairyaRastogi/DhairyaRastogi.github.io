'use strict';
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const nav=$('#nav'),toggle=$('.hamb'),menus=all('.navgroup');
function mobile(open){
 nav.classList.toggle('show',open);
 toggle.setAttribute('aria-expanded',String(open));
 toggle.setAttribute('aria-label',open?'Close menu':'Open menu');
 if(open)nav.querySelector('a').focus();
 if(!open)menus.forEach(m=>m.open=false);
}
toggle.onclick=()=>mobile(!nav.classList.contains('show'));
menus.forEach(m=>m.addEventListener('toggle',()=>{if(m.open)menus.filter(other=>other!==m).forEach(o=>o.open=false)}));
all('#nav a').forEach(a=>{if(a.pathname===location.pathname)a.setAttribute('aria-current','page')});
document.addEventListener('click',e=>{
 if(!e.target.closest('header'))mobile(false);
 else if(!e.target.closest('.navgroup'))menus.forEach(m=>m.open=false);
});
document.addEventListener('focusin',e=>{if(!e.target.closest('header'))mobile(false)});
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape')return;
 const active=menus.find(m=>m.open);
 if(active){active.open=false;active.querySelector('summary').focus()}
 else if(nav.classList.contains('show')){mobile(false);toggle.focus()}
});
all('dialog').forEach(d=>{
 d.querySelector('.close').onclick=()=>d.close();
 d.addEventListener('click',e=>{if(e.target===d)d.close()});
});
const movie=$('#movie'),video=$('#movie video');
all('[data-film]').forEach(b=>b.onclick=()=>{movie.showModal();video.play().catch(()=>{})});
movie?.addEventListener('close',()=>{video.pause();video.currentTime=0});
all('.dots button').forEach((button,i)=>button.onclick=()=>{
 all('.reviews figure').forEach((f,j)=>{f.hidden=i!==j});
 all('.dots button').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
});
const chooser=$('#chooser'),box=$('#questions');
const aims=[
 ['I say yes when I want to say no.','boundaries','Try “Let me check and get back to you.” Give yourself an hour to choose.'],
 ['I keep doubting my choices.','self-trust','Write down what you would choose before you ask anyone else.'],
 ['I can’t switch off.','overthinking','Name one unfinished task and when you will return to it.'],
 ['My role at home is changing.','life-transitions','Which part of your old routine do you want to keep for yourself?'],
 ['I feel alone in my relationship.','lonely-in-marriage','Think of one ordinary moment when you would like more company.'],
 ['Work is taking over my life.','always-on-at-work','Choose one recurring request that someone else could handle with a clear handover.'],
 ['I’m hard on myself about my body.','body-kindness','Think of a photo you love. What was happening just before it was taken?']
];
const steps=[
 ['What feels familiar?',aims.map(a=>a[0])],
 ['How would you like to begin?',['A one-to-one conversation','A quiet guided practice','A circle of women','On my own']],
 ['What feels comfortable to share?',['I’d like to keep this private.','I’m open to sharing in a group.','I’d rather not speak about it yet.']],
 ['How would you like to work?',['Practical steps only','I welcome spiritual practices.','I’m open to either.']],
 ['What fits right now?',['Free resources only','Up to 30 minutes · ₹1,499','An hour · ₹3,000','I can consider a longer programme.']]
];
function suggestion([goal,format,privacy,style,time]){
 const [,slug,prompt]=aims[goal],guide='/guidance/'+slug+'/';
 let title='Start with a private reflection',reason='Read a short guide at your pace. No sign-up or payment is needed.',url=guide,action='Read your guide';
 if(format===1&&style!==0&&(time===0||privacy===2)){
  title='Try three quiet minutes';url='/practice/pause/';action='Play the free practice';reason='A short chime practice lets you try meditation without sharing your story.';
 }else if(format===3||time===0||privacy===2){
  if(goal===0){title='Seven days of small steps';url='/practice/week/';action='Start the free week'}
 }else if(format===2&&privacy===1&&style!==0&&time===3){
  title='Explore Sister Code';reason='You’re open to a group, spiritual practices and a longer commitment. Check the total fee and sharing rules for this 12-week circle first.';url='/sessions/sister-code/';action='See the group format';
 }else if(format===1&&style!==0){
  title='Guided meditation';reason='You chose a quiet practice. A private online session takes 30 minutes and costs ₹1,499.';url='/sessions/meditation/';action='Explore meditation';
 }else if(time>=2){
  title='One-to-one coaching';reason=(format===2?'A circle involves shared discussion, rituals and a 12-week commitment. ':'')+'A private hour online gives you room to practise a real conversation. You can keep it entirely practical. ₹3,000.';url='/sessions/coaching/';action='See private coaching';
 }else reason='A full coaching conversation takes an hour. For a shorter practical step, try this free guide first.';
 return {prompt,guide,title,reason,url,action};
}
let answers=[];
function render(head,tag,html){
 box.innerHTML='<p class="kicker">'+tag+'</p><h2 id="ask" tabindex="-1">'+head+'</h2>'+html;
 chooser.scrollTop=0;box.querySelector('h2').focus({preventScroll:true});
}
function ask(){
 const n=answers.length;
 if(n===steps.length){
  const {prompt,guide,title,reason,url,action}=suggestion(answers);
  const alt=url===guide?'/practice/':guide;
  render(title,'Your starting point','<p>'+reason+'</p><div class="suggest"><strong>A first step today</strong><p>'+prompt+'</p></div><div class="actions"><a class="btn" href="'+url+'">'+action+'</a><a class="textlink" href="'+alt+'">'+(url===guide?'Free practices':'Read your guide')+'</a><a class="textlink" href="/sessions/">Compare fees</a></div><button class="back">Back</button><button class="back again">Start again</button>');
  box.querySelector('.again').onclick=start;
  signalAction('finder_complete');
 }else{
  const [head,list]=steps[n];
  render(head,'Question '+(n+1)+' of '+steps.length,'<progress max="5" value="'+(n+1)+'" aria-label="Question progress"></progress><div class="options">'+list.map(o=>'<button>'+o+'</button>').join('')+'</div><small>Only on this page. Your answers aren’t saved or sent.</small>'+(n?'<button class="back">Back</button>':''));
  box.querySelectorAll('.options button').forEach((b,i)=>b.onclick=()=>{answers.push(i);ask()});
 }
 if(n)box.querySelector('.back').onclick=()=>{answers.pop();ask()};
}
function start(){answers=[];ask()}
function signalAction(name){
 document.dispatchEvent(new CustomEvent('puja-action',{detail:{name}}));
}
document.addEventListener('click',event=>{
 const a=event.target.closest('a');
 if(!a)return;
 const href=a.getAttribute('href')||'';
 if(href.startsWith('mailto:'))signalAction('email_draft');
 if(href.startsWith('tel:'))signalAction('phone_link');
 if(href.includes('/book/'))signalAction('calendar_open');
});
all('[data-quiz]').forEach(b=>b.onclick=e=>{if(!chooser.showModal)return;e.preventDefault();chooser.showModal();start();signalAction('finder_start')});
chooser.addEventListener('close',()=>{answers=[];box.replaceChildren()});
if($('.pick')){
 const key=new URLSearchParams(location.search).get('session');
 const target=all('.pick').find(p=>p.id===key);
 if(target){target.open=true;requestAnimationFrame(()=>target.scrollIntoView({block:'start',behavior:'instant'}))}
 all('.pick').forEach(p=>p.addEventListener('toggle',()=>{if(p.open)all('.pick').filter(q=>q!==p).forEach(q=>q.open=false)}))
}

if($('#run')){
 const run=$('#run'),reset=$('#reset'),time=$('#time'),cue=$('#cue'),instruction=$('#instruction');
 const stages=[
  [cue.textContent,instruction.textContent],
  ['Arrive','Feel the support of the chair. Rest your eyes somewhere comfortable and let your breathing settle naturally.'],
  ['Put it down','Write one unfinished thought. If there is a next step, write down when you’ll take it. Then turn the paper over.'],
  ['Listen','Find a sound in the distance, then one nearby. If your mind wanders, simply return to listening.'],
  ['Take your time','The five minutes are yours. Choose what you want to do next.']
 ];
 let remaining=300000,end=0,clock=null,stage=0;
 function update(){
  if(clock!==null) remaining=Math.max(0,end-Date.now());
  let sec=Math.ceil(remaining/1000);
  time.textContent=Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');
  const next=sec===0?4:sec<=120?3:sec<=240?2:clock!==null||remaining<300000?1:0;
  if(next!==stage){stage=next;cue.textContent=stages[stage][0];instruction.textContent=stages[stage][1]}
  if(!sec){clearInterval(clock);clock=null;run.textContent='Start again'}
 }
 run.onclick=()=>{
  if(clock!==null){update();clearInterval(clock);clock=null;if(remaining)run.textContent='Resume'}
  else{if(remaining===0)remaining=300000;end=Date.now()+remaining;clock=setInterval(update,250);run.textContent='Pause';update()}
 };
 reset.onclick=()=>{clearInterval(clock);clock=null;remaining=300000;run.textContent='Start';update()};
 window.addEventListener('pagehide',()=>{if(clock!==null)run.click()},{once:true});
}

const bell=$('#bell'),track=$('.player audio');
if(track){
 const cues=['First bell · Feel your feet on the floor.','Second bell · Choose an intention.','Third bell · Imagine one small action.','Closing bells · Return to the room.'];
 track.ontimeupdate=()=>{const t=track.currentTime,cue=cues[t<60?0:t<120?1:t<173?2:3];if(bell.textContent!==cue)bell.textContent=cue};
}
const dateKey=(date=new Date())=>[date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
function convert(day,hour,zone){
 return new Intl.DateTimeFormat('en-IN',{timeZone:zone,weekday:'short',day:'numeric',month:'short',year:'numeric',hour:'numeric',minute:'2-digit',hour12:true,timeZoneName:'short'}).format(new Date(day+'T'+hour+':00+05:30'));
}
const zones=$('#zones');
if(zones){
 const date=$('#delhi'),time=$('#ist'),zone=$('#zone'),there=$('#there');
 date.value=new Date(Date.now()+19800000).toISOString().slice(0,10);
 const local=Intl.DateTimeFormat().resolvedOptions().timeZone;
 if(local)zone.add(new Option('My device · '+local.replaceAll('_',' '),local,true,true),0);
 function showTime(){
  try{there.textContent=convert(date.value,time.value,zone.value)}
  catch{there.textContent='Enter a valid date and time.'}
 }
 zones.onsubmit=e=>{e.preventDefault();showTime()};zones.oninput=showTime;zones.onchange=showTime;
 showTime();zones.hidden=false;
}
const checklist=$('.checklist');
if(checklist){
 const key='personal-listening-21-v2',keep=$('#keep'),days=all('.tick'),count=$('#count');
 function status(write=true){
  const done=days.filter(d=>d.checked).length;
  count.textContent=done+' of '+days.length+' listening days marked.';
  try{
   if(!write)return;
   if(keep.checked)localStorage.setItem(key,JSON.stringify({ticks:days.map(d=>Number(d.checked)).join(''),until:Date.now()+30*86400000}));
   else localStorage.removeItem(key);
  }catch{keep.checked=false;count.textContent+=' Browser storage is unavailable. Changes will stay on this page only.'}
 }
 try{
  const raw=localStorage.getItem(key);
  const saved=raw?.startsWith('{')?JSON.parse(raw):null;
  const value=saved&&saved.until>Date.now()?saved.ticks:null;
  if(raw&&!value)localStorage.removeItem(key);
  if(value&&value.length===days.length&&/^[01]+$/.test(value)){keep.checked=true;days.forEach((d,i)=>d.checked=value[i]==='1')}
 }catch{}
 checklist.hidden=false;checklist.onchange=()=>status();
 $('#clear').onclick=()=>{days.forEach(d=>d.checked=false);keep.checked=false;status()};status(false);
}
function calendar(day,hour,count=7){
 const id=day.replaceAll('-','')+'T'+hour.replace(':','')+'00';
 return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Personal Time//Reminders//EN','BEGIN:VEVENT','UID:'+id+'-'+Date.now()+'@personal-time.invalid','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z','DTSTART:'+id,'DURATION:PT10M','RRULE:FREQ=DAILY;COUNT='+count,'SUMMARY:Personal time','CLASS:PRIVATE','BEGIN:VALARM','TRIGGER:PT0M','ACTION:DISPLAY','DESCRIPTION:Personal time','END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n');
}
const reminders=$('#reminders');
if(reminders){
 $('.remind').hidden=false;
 const day=$('#day'),hour=$('#hour');
 day.min=day.value=dateKey();
 reminders.onsubmit=e=>{
  e.preventDefault();
  if(new Date(day.value+'T'+hour.value).getTime()<=Date.now()){$('#saved').textContent='Choose a future time to include all reminders.';return}
  const file=new Blob([calendar(day.value,hour.value,checklist?21:7)],{type:'text/calendar;charset=utf-8'});
  const anchor=document.createElement('a');
  anchor.href=URL.createObjectURL(file);anchor.download='personal-time.ics';
  document.body.append(anchor);anchor.click();anchor.remove();
  setTimeout(()=>URL.revokeObjectURL(anchor.href),30000);
  $('#saved').textContent='Open personal-time.ics in your calendar and confirm the reminders.';
 };
}
const filters=all('[data-filter]');
if(filters.length){
 const entries=all('.sessions .session');
 function filterBy(type){
  const keys={single:['coaching','meditation'],private:['coaching','meditation','rtt'],group:['sister-code','body-image']};
  for(const entry of entries){
   const slug=entry.getAttribute('href').split('/').filter(Boolean).pop();
   entry.hidden=type!=='all'&&!keys[type].includes(slug);
  }
  filters.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===type)));
  $('#matches').textContent=entries.filter(a=>!a.hidden).length+' options shown';
 }
 filters.forEach(b=>b.onclick=()=>filterBy(b.dataset.filter));
 $('.filters').hidden=false;filterBy('all');
}
window.addEventListener('pagehide',()=>{if(chooser.open)chooser.close();if(movie?.open)movie.close()});
