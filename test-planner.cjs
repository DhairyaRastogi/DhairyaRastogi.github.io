const {readFileSync}=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
class Node {
 constructor(){this.style={};this.dataset={};this.children=[];this.options=[];this.value='';this.attrs={}}
 add(option){this.options.push(option);if(this.options.length===1)this.value=option.value}
 get selectedOptions(){return this.options.filter(o=>o.value===this.value)}
 append(child){this.children.push(child)}
 setAttribute(k,v){this.attrs[k]=v}
 removeAttribute(k){delete this[k]}
 replaceChildren(){this.children=[]}
 reset(){}
 focus(){}
 querySelectorAll(){return this.children}
}
(async()=>{
for(const world of [false,true]){
 const html=readFileSync('public/'+(world?'international/':'')+'book/index.html','utf8');
 const dom=Object.fromEntries([...html.matchAll(/ id="([^"]+)"/g)].map(m=>[m[1],new Node()]));
 dom.planner.dataset.version=world?'world':'india';
 for(const [_,id,opts] of html.matchAll(/<select id="(pricing|service)">(.*?)<\/select>/g)){
  for(const [,attrs,label] of opts.matchAll(/<option(.*?)>([^<]*)<\/option>/g)){
   const n=new Node();n.textContent=label;n.value=attrs.match(/value="(.*?)"/)[1];
   n.dataset=Object.fromEntries([...attrs.matchAll(/data-([a-z]+)="(.*?)"/g)].map(m=>[m[1],m[2]]));
   dom[id].add(n);
  }
 }
 const events=[];
 const {initialise,schedule,day,hour}=await import('./calendar.mjs');
 const db=new (require('node:sqlite').DatabaseSync)(':memory:');
 const sql={exec(q,...args){return db.prepare(q).all(...args)}};
 initialise(sql);
 const first=Math.floor(Date.now()/day)*day+3*day+270*60000;
 const run=(op,admin=true)=>schedule(sql,op,admin);
 for(const [index,kind] of ['coaching','meditation','rtt'].entries()){
  const result=run({op:'add',kind,first:first+index*hour,second:first+2*day});
  assert.ok(result.slots);
 }
 const server=async(url,options)=>{
  assert.equal(url,'/api/diary');
  const result=run(JSON.parse(options.body),false);
  return {ok:!result.error,status:result.status||200,headers:{get:()=>'application/json'},json:async()=>result};
 };
 const mock={window:{addEventListener(){}},fetch:server,document:{getElementById:id=>dom[id],createElement:()=>new Node()},location:{protocol:'https:',search:'?session=rtt&region=GB'},Option:class{constructor(t,v){this.value=v;this.textContent=t}},URLSearchParams,Intl,console};
 vm.runInNewContext(readFileSync('public/diary.js','utf8'),mock);
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(dom.service.value,world?'coaching':'rtt');
 assert.ok(dom.slotList.children.length);dom.slotList.children[0].onclick();assert.ok(dom.chatRequest.href.startsWith('https://wa.me/919818939687?'));
 if(!world)assert.ok(dom.myTimes.textContent.includes(' · '));
 const zones=world?['Europe/London','America/Los_Angeles','Pacific/Auckland']:['Asia/Kolkata'];
 for(const r of dom.pricing.options.filter(o=>o.value))for(const k of dom.service.options)for(const z of zones){
  dom.pricing.value=r.value;dom.service.value=k.value;dom['zone-choice'].value=z;dom.service.onchange();
  assert.equal(dom.enquire.hidden,true);
  assert.ok(dom.priceShown.textContent.includes(r.dataset.currency+' '+Number(r.dataset[k.value]).toLocaleString('en-IN')));
  dom.slotList.children[0].onclick();assert.equal(dom.enquire.hidden,false);assert.ok(!dom.requestFields.hidden);
  dom.after.onclick();assert.ok(dom.enquire.hidden);
  events.push(1);
 }
 // Drive both form handlers with the real SQLite booking operations.
 if(world){
  dom.pricing.value='';dom.pricing.onchange();
  assert.ok(dom['month-view'].hidden&&!dom.priceShown.textContent.includes('NaN'));
  dom.pricing.value='GB';
 }
 dom.service.value=world?'coaching':'rtt';dom.service.onchange();
 dom.slotList.children[0].onclick();
 dom.requestEmail.value='guest@example.org';dom.consent.checked=true;
 const submit=()=>dom.enquire.onsubmit({preventDefault(){}});
 await submit();
 const pending=run({op:'list'}).requests[0];
 assert.equal(pending.market,world?'GB':'IN');
 assert.ok(dom.done.textContent.includes(pending.id.slice(0,13)));
 assert.ok(dom['save-request'].href.startsWith('data:text/plain'));
 assert.equal(dom.enquire.hidden,true);
 dom.slotList.children[0].onclick();dom.consent.checked=true;
 run({op:'confirm',id:pending.id});
 await submit();
 assert.match(dom.done.textContent,/no longer available/);
 assert.ok(dom['month-view'].hidden&&!dom['ask-alternative'].hidden);
 run({op:'cancel',id:pending.id});run({op:'reopen',id:pending.slot});
 dom.reloadTimes.onclick();await new Promise(resolve=>setImmediate(resolve));
 assert.equal(dom.slotList.children.length,1);
 db.close();
 console.log('Form to SQLite, receipt, stale selection, cancellation and reopening passed.');
 console.log(world?'International':'India',events.length,'planner cases passed');
}

})().catch(err=>{console.error(err);process.exitCode=1});
