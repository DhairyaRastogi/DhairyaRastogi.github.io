const {readFileSync}=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
class Node {
 constructor(){this.style={};this.dataset={};this.children=[];this.options=[];this.value='';this.attrs={}}
 add(option){this.options.push(option);if(this.options.length===1)this.value=option.value}
 get selectedOptions(){return this.options.filter(o=>o.value===this.value)}
 append(child){this.children.push(child)}
 setAttribute(k,v){this.attrs[k]=v}
 removeAttribute(k){delete this[k]}
 replaceChildren(){this.children=[]}
 querySelectorAll(){return this.children}
}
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
 const mock={document:{getElementById:id=>dom[id],createElement:()=>new Node()},location:{protocol:'file:',search:'?session=rtt'},Option:class{constructor(t,v){this.value=v;this.textContent=t}},URLSearchParams,Intl,console};
 vm.runInNewContext(readFileSync('public/diary.js','utf8'),mock);
 assert.equal(dom.service.value,world?'coaching':'rtt');
 assert.ok(dom.slotList.children.length);dom.slotList.children[0].onclick();assert.ok(dom.chatRequest.href.startsWith('https://wa.me/919818939687?'));
 if(!world)assert.ok(dom.myTimes.textContent.includes(' · '));
 const zones=world?['Europe/London','America/Los_Angeles','Pacific/Auckland']:['Asia/Kolkata'];
 for(const r of dom.pricing.options)for(const k of dom.service.options)for(const z of zones){
  dom.pricing.value=r.value;dom.service.value=k.value;dom['zone-choice'].value=z;dom.service.onchange();
  assert.equal(dom.enquire.hidden,true);
  assert.ok(dom.priceShown.textContent.includes(r.dataset.currency+' '+Number(r.dataset[k.value]).toLocaleString('en-IN')));
  dom.slotList.children[0].onclick();assert.equal(dom.enquire.hidden,false);assert.ok(dom.requestFields.hidden);
  dom.after.onclick();assert.ok(dom.enquire.hidden);
  events.push(1);
 }
 console.log(world?'International':'India',events.length,'planner cases passed');
}
