// Focused unit tests for site.js. No browser or real requests.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const world=process.argv.includes('--world');
const src=fs.readFileSync(world?'public/international/site.js':'public/site.js','utf8');
let total=0;
function env(selected='',extra=false,storage=new Map()){
 const nodes={},sets={};
 let timer,now=0;
 class Element {
  constructor(id){this.id=id;this.checked=false;this.open=false;this.events={};this.textContent=id;this.attrs={};this.classList={toggle(){},contains(){return false}}}
  getAttribute(k){return this.attrs[k]}
  setAttribute(k,v){this.attrs[k]=v}
  addEventListener(k,fn){this.events[k]=fn}
  focus(){} add(){}
  scrollIntoView(){this.scrolled=true}
  querySelector(k){return nodes[k]??=new Element(k)}
  querySelectorAll(k){return sets[k]||[]}
  set innerHTML(s){this.html=s;sets['.options button']=[...s.matchAll(/<button>/g)].map(()=>new Element('choice'))}
  get innerHTML(){return this.html}
  replaceChildren(){this.innerHTML=''}
  showModal(){this.open=true}
  close(){this.open=false;this.events.close?.()}
 }
 let actions=[];
 if(!extra) for(const k of ['#zones','.checklist','#reminders','.player audio'])nodes[k]=null;
 if(extra){
 sets['[data-filter]']=['all','single','private','group'].map(filter=>Object.assign(new Element(filter),{dataset:{filter}}));
 sets['.sessions .session']=['coaching','meditation','rtt','body-image','sister-code'].map(key=>{const a=new Element(key);a.setAttribute('href','/sessions/'+key+'/');return a});
 }
 if(extra)sets['.tick']=Array.from({length:21},(_,i)=>new Element(i));
 const doc=new Element('document');
 sets['.pick']=['coaching','meditation','sister-code','rtt','body-image'].map(key=>new Element(key));
 sets['[data-quiz]']=[new Element('quiz')];sets['.dots button']=[0,1,2].map(i=>new Element(i));
 sets['.reviews figure']=[0,1,2].map(i=>new Element(i));
 if(!extra)doc.querySelector=k=>Object.hasOwn(nodes,k)?nodes[k]:nodes[k]=new Element(k);
 doc.dispatchEvent=ev=>actions.push(ev.detail);
 let c=vm.createContext({document:doc,CustomEvent:class {constructor(n,opt){this.detail=opt.detail}},
 localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},
 Option:class{}, window:new Element('window'),location:{search:'?session='+selected,pathname:'/book/'},URLSearchParams,requestAnimationFrame:fn=>fn(),setInterval:fn=>{timer=fn;return 1},clearInterval:()=>timer=null,Date:extra?Date:{now:()=>now}});
 vm.runInContext(src,c);
 return {nodes,sets,c,actions,step(t){now+=t;timer?.()}};
}
const base=env();
const {nodes:ui,sets:choices,actions}=base;
for(let goal=0;goal<7;goal++)for(let format=0;format<4;format++)for(let privacy=0;privacy<3;privacy++)for(let style=0;style<3;style++)for(let time=0;time<4;time++){
 choices['[data-quiz]'][0].onclick({preventDefault(){}});
 for(const index of [goal,format,privacy,style,time])choices['.options button'][index].onclick();
 const result=ui['#questions'].innerHTML;
 const hrefs=Array.from(result.matchAll(/href="([^"]+)"/g),m=>m[1]);
 assert.equal(hrefs.length,world?4:3);hrefs.forEach(h=>assert.ok(fs.existsSync('public'+h+'index.html'),h));
 const first=hrefs[0].replace('/international/','/');
 if(!time||privacy===2||format===3)assert.ok(!first.startsWith('/sessions/'));
 if(privacy===0||style===0||time!==3)assert.ok(!first.includes('sister-code'));
 if(!style)assert.ok(!first.includes('meditation'));
 if(time===1)assert.ok(!first.includes('coaching'));
 assert.ok(!first.includes('body-image')&&!first.includes('rtt'));
 ui['.back'].onclick();assert.equal(choices['.options button'].length,4);choices['.options button'][time].onclick();
 ui['.again'].onclick();assert.equal(choices['.options button'].length,7);
 ui['#chooser'].close();assert.equal(ui['#questions'].innerHTML,'');total++;
}
assert.equal(actions.length,total*3);
assert.ok(actions.every(a=>Object.keys(a).length===1 && /^finder_(start|complete)$/.test(a.name)));
const mem=new Map();
const a=env('',true,mem);
a.sets['.tick'][0].checked=true;a.nodes['.checklist'].onchange();assert.equal(mem.size,0);
a.nodes['#keep'].checked=true;a.nodes['.checklist'].onchange();assert.equal(mem.size,1);
const b=env('',true,mem);assert.ok(b.sets['.tick'][0].checked);b.nodes['#clear'].onclick();assert.equal(mem.size,0);
for(const [t,n] of [[0,0],[60,1],[120,2],[174,3]]){
 b.nodes['.player audio'].currentTime=t;b.nodes['.player audio'].ontimeupdate();assert.ok(b.nodes['#bell'].textContent.startsWith(['First','Second','Third','Closing'][n]));
}
b.sets['[data-filter]'].forEach((btn,i)=>{
 btn.onclick(); assert.equal(b.sets['.sessions .session'].filter(a=>!a.hidden).length,[5,2,3,2][i]);
 assert.equal(btn.attrs['aria-pressed'],'true');
});
assert.ok(b.c.calendar('2027-01-02','17:00',21).includes('COUNT=21'));
const ics=b.c.calendar('2027-01-02','17:00');
assert.ok(ics.includes('DTSTART:20270102T170000')&&ics.includes('COUNT=7')&&ics.includes('CLASS:PRIVATE')&&!ics.includes('Puja'));
for (const [day,expected] of [['2027-01-05','3:30'],['2027-07-05','4:30']])assert.ok(b.c.convert(day,'17:00','America/Los_Angeles').includes(expected));
assert.ok(b.c.convert('2027-01-01','00:10','America/Los_Angeles').includes('2026'));
console.log('Time zones with daylight saving and rollover, reminder file, audio cues, opt-in storage, clear and limited anonymous event payloads passed.');
for(let s of ['coaching','meditation','sister-code','rtt','body-image','missing']){
 const {sets}=env(s);
 assert.deepEqual(sets['.pick'].filter(el=>el.open&&el.scrolled).map(el=>el.id),s==='missing'?[]:[s]);
}
const {nodes,sets,step}=env();
for(let i=0;i<3;i++){sets['.dots button'][i].onclick();assert.equal(sets['.reviews figure'].filter(f=>!f.hidden)[0].id,i)}
nodes['#run'].onclick();step(60000);assert.equal(nodes['#time'].textContent,'4:00');assert.equal(nodes['#cue'].textContent,'Put it down');
nodes['#run'].onclick();step(120000);assert.equal(nodes['#time'].textContent,'4:00');
nodes['#run'].onclick();step(120000);assert.equal(nodes['#cue'].textContent,'Listen');
step(120000);assert.equal(nodes['#time'].textContent,'0:00');assert.equal(nodes['#run'].textContent,'Start again');
nodes['#reset'].onclick();assert.equal(nodes['#time'].textContent,'5:00');
console.log(total,'finder paths, all booking choices, invalid option, three testimonial controls, timer transitions and reset passed.');
