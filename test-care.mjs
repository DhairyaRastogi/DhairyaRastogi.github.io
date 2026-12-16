import {DatabaseSync} from 'node:sqlite';
import {initialise,schedule,day,notice} from './calendar.mjs';
import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const db=new DatabaseSync(':memory:');
const sql={exec(q,...args){return db.prepare(q).all(...args)}};
sql.exec('CREATE TABLE requests(id TEXT PRIMARY KEY,slot TEXT,email TEXT,zone TEXT,market TEXT,created INTEGER,state TEXT)');
initialise(sql);initialise(sql);
const now=Date.parse('2027-03-01T04:30:00Z');
const op=(data,admin=false,time=now)=>schedule(sql,data,admin,time);
const list=()=>op({op:'list'},true);
op({op:'add',kind:'coaching',first:now+5*day},true);
const slot=op({op:'times'}).slots[0];
const request={op:'request',...slot,zone:'Asia/Kolkata',market:'IN',email:'test@example.org',consent:true,notice};
for(const bad of [{consent:false},{notice:null},{notice:'older'},{consent:'true'}])assert.equal(op({...request,...bad}).status,400);
assert.equal(op(request).received,true);assert.equal(list().requests[0].notice,notice);
assert.ok(op({op:'confirm',id:list().requests[0].id},true).slots[0].held);
const data={op:'support',kind:'withdraw',client:'Example',reference:'demo',email:'test@example.org',notice,confirm:true};
for(const bad of [{confirm:false},{reference:''},{notice:null},{client:''},{kind:'ignore'},{email:'bad'}])assert.equal(op({...data,...bad}).status,400);
const receipt=op(data);
assert.ok(receipt.ticket&&receipt.created===now);
assert.equal(list().cases.length,1);
assert.equal(list().requests[0].state,'confirmed');
assert.equal(op({op:'resolve',id:receipt.ticket}).status,401);
assert.deepEqual(op({op:'times'}),{slots:[]});
assert.equal(op({op:'resolve',id:receipt.ticket},true).cases.length,0);
for(const kind of ['move','cancel','refund','privacy','complaint','access'])assert.equal(op({...data,kind,confirm:false,client:'',reference:''}).received,true);
assert.equal(list().cases.length,6);
op({op:'times'},false,now+91*day);assert.equal(list().cases.length,0);
console.log('Notice history, consent, withdrawal safeguards, privacy, permissions and expiry passed');
for(const offline of [true,false]){
 const nodes={};const el=id=>nodes[id]??={value:'',focus(){},reset(){},hidden:false,selectedOptions:[{textContent:'Withdraw from contract'}]};
 let sent=[];
 const context=vm.createContext({document:{getElementById:el},URLSearchParams,location:{protocol:offline?'file:':'https:',search:'?action=withdraw'},fetch:async (url,params)=>{
  assert.equal(url,'/api/diary');sent.push(JSON.parse(params.body));return {ok:true,headers:{get:()=>'application/json'},json:async()=>receipt};
 }});
 vm.runInContext(readFileSync('public/care.js','utf8'),context);
 const submit=()=>el('support-form').onsubmit({preventDefault(){}});
 assert.equal(el('care-kind').value,'withdraw');el('care-email').value=data.email;el('care-name').value=data.client;el('care-reference').value=data.reference;
 await submit();assert.equal(sent.length,0);
 if(offline){assert.equal(el('support-form').hidden,true);continue}
 assert.equal(el('care-submit').textContent,'Confirm withdrawal');
 el('care-back').onclick();await submit();assert.equal(sent.length,0);
 await submit();assert.equal(sent.length,1);
 assert.equal(sent[0].confirm,true);assert.equal(sent[0].notice,notice);
 assert.ok(el('care-status').textContent.includes(receipt.ticket));assert.ok(el('care-save').href.startsWith('data:text/plain'));
}
console.log('Two-step support flow, receipt and offline preview passed');
function light(hex){
 const [r,g,b]=hex.match(/../g).map(x=>parseInt(x,16)/255).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4);
 return .2126*r+.7152*g+.0722*b;
}
let worst=22;
for(const [fg,bg] of [['203d34','fcfaf5'],['49564d','fcfaf5'],['905b2e','f3eee4'],['203d34','e4ede3'],['ffffff','203d34'],['815832','f3eee4'],['656e65','fcfaf5'],['fffaf1','203d34'],['203d34','e9efe6'],['49564d','e9efe6']]){
 const a=light(fg),b=light(bg),r=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
 assert.ok(r>=4.5,fg+' on '+bg);worst=Math.min(worst,r);
}
console.log('10 solid colour text pairs verified. Minimum ratio '+worst.toFixed(2)+':1.');
