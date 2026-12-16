'use strict';
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const nav=$('#nav'),toggle=$('.hamb'),menus=all('.navgroup');
function mobile(open){
 nav.classList.toggle('show',open);
 toggle.setAttribute('aria-expanded',String(open));
 toggle.setAttribute('aria-label',open?'Close menu':'Open menu');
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
 ['I want to say no without feeling guilty.','boundaries','A real request you wish you’d handled differently is a useful place to begin.'],
 ['I keep second-guessing myself.','self-trust','Bring a decision you keep revisiting and explore what you would choose for yourself.'],
 ['I find it hard to switch off.','overthinking','Try a simple way to set down a recurring thought at the end of the day.'],
 ['I’m finding my feet after a change.','life-transitions','Look at which parts of your old routine you want to keep and what you want to try next.'],
 ['I want to feel kinder towards my body.','body-image','Explore the language you use with yourself and the expectations you’ve picked up.']
];
const options=[
 ['A private conversation','coaching','One-to-one coaching','60 minutes online · ₹3,000','A private conversation gives you time to explore this at your pace.'],
 ['A quiet, guided practice','meditation','Guided meditation','30 minutes online · ₹1,499','Start with a practice you can repeat between sessions, without needing to tell your whole story.'],
 ['A group of women','sister-code','Sister Code','12 weeks · Ask about the next group','Explore this in a small circle with writing, guided practices and discussion.'],
 ['Something I can try on my own','journal','A first step at home','Free to read','Start with a short reflection and an exercise you can try today.']
];
let aim=0;
function render(head,tag,html){
 box.innerHTML='<p class="kicker">'+tag+'</p><h2 id="ask" tabindex="-1">'+head+'</h2>'+html;
 chooser.scrollTop=0;box.querySelector('h2').focus({preventScroll:true});
}
function select(head,tag,list,fn,back){
 render(head,tag,'<div class="options">'+list.map(o=>'<button>'+o[0]+'</button>').join('')+'</div><small>Private to this page. Your answers aren’t saved or sent.</small>'+(back?'<button class="back">Back</button>':''));
 box.querySelectorAll('.options button').forEach((b,i)=>b.onclick=()=>fn(i));
 if(back)box.querySelector('.back').onclick=back;
}
function start(){select('What feels closest to home?','First of two questions',aims,i=>{aim=i;second()})}
function second(){select('What would feel most comfortable?','Second of two questions',options,result,start)}
function result(i){
 let [,slug,h,meta,desc]=options[i];
 const [,topic,prompt]=aims[aim];
 if(i===2&&aim===4){slug='body-image';h='Body image & self-worth';meta='8 weeks online · ₹1,00,000';desc='Ask about the format and privacy of this group before deciding. A single coaching session is also available.'}
 const guide=aim===4?'/sessions/body-image/#details':'/guidance/'+topic+'/';
 let url=i===3?guide:'/sessions/'+slug+'/';
 if(i===3&&aim===4){h='A reflection on self-worth';desc='Try writing down a comment you often make about your body. What would you say to a friend who said the same thing? Write that reply to yourself.'}
 render(h,'A possible starting point','<p>'+prompt+' '+desc+'</p><p>'+meta+'</p><div class="actions"><a class="btn" href="'+url+'">'+(i===3?(aim===4?'Read the reflection':'Read the guide'):'See session details')+'</a><a class="textlink" href="/sessions/">Compare all options</a></div><button class="back">Start again</button>');
 box.querySelector('.back').onclick=start;
}
all('[data-quiz]').forEach(b=>b.onclick=e=>{if(!chooser.showModal)return;e.preventDefault();chooser.showModal();start()});
chooser.addEventListener('close',()=>{aim=0;box.replaceChildren()});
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
