// Only run on an isolated, empty staging deployment or local Wrangler instance.
// Uses the actual page controls and does not send client email or collect payment.
const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
const origin=process.env.PUJA_TEST_ORIGIN;
const key=process.env.PUJA_TEST_KEY;
const url=new URL(origin);
if(url.origin!==origin||!(url.protocol==='https:'||['127.0.0.1','localhost'].includes(url.hostname))||!key||key.length<32||process.env.PUJA_EMPTY_TEST_DIARY!=='yes')
 throw Error('Use an isolated test origin, the test key and explicit empty diary confirmation.');
const email='calendar-check@example.org';
const date=n=>new Date(Date.now()+n*86400000).toISOString().slice(0,10);
async function run(engine){
 const browser=await engine.launch();
 try{
  const errors=[];
  const context=await browser.newContext({timezoneId:'America/Los_Angeles',viewport:{width:390,height:844},reducedMotion:'reduce'});
  const [owner,client,other]=await Promise.all([context.newPage(),context.newPage(),context.newPage()]);
  for(const p of [owner,client,other]){
   p.setDefaultTimeout(12000);
   p.on('pageerror',e=>errors.push(e.message));
   p.on('request',r=>{if(/^https?:/.test(r.url())&&new URL(r.url()).origin!==origin)errors.push('Unexpected third-party request')});
   p.on('dialog',dialog=>dialog.accept());
  }
  await owner.setViewportSize({width:1440,height:960});
  const open=async(p,path)=>{
   const response=await p.goto(origin+path);
   assert.equal(response.status(),200,path);
   assert.equal(new URL(p.url()).origin,origin);
   assert.ok(response.headers()['content-security-policy']?.includes("frame-ancestors 'none'"));
   await p.waitForFunction(()=>document.readyState==='complete');
  };
  const button=(p,name)=>p.getByRole('button',{name,exact:true});
  const inbox=async loc=>{
   const answer=owner.waitForResponse(r=>r.url()===origin+'/api/diary'&&r.request().method()==='POST');
   await loc.click();
   const res=await answer;
   assert.equal(res.status(),200,'Diary action');
   assert.equal(res.headers()['cache-control'],'no-store');
   await owner.waitForFunction(()=>!document.querySelector('#feedback').textContent.includes('Updating'));
   return res.json();
  };
  const clickOwner=title=>inbox(button(owner,title));
  await open(owner,'/manage/');
  await owner.fill('#key',key);
  const empty=await clickOwner('Sign in');
  assert.ok(!empty.requests.length&&!empty.cases.length&&!empty.slots.length,'A dedicated empty staging diary is required.');
  const publish=async(kind,day,time,follow)=>{
   await owner.selectOption('#type',kind);
   await owner.fill('#first',date(day)+'T'+time);
   if(follow)await owner.fill('#second',date(follow)+'T'+time);
   await inbox(owner.locator('#publish'));
  };
  await publish('coaching',5,'08:00');
  await open(client,'/international/online/');
  await client.locator('a[href="/international/book/?region=US&session=coaching"]').click();
  await client.waitForSelector('#slotList button');
  assert.equal(await client.inputValue('#pricing'),'US');
  assert.ok((await client.textContent('#priceShown')).includes('USD 99'));
  await client.locator('#dayGrid button:enabled').first().click();
  await client.locator('#slotList button').first().click();
  assert.ok((await client.textContent('#delhiTimes')).includes('New Delhi'));
  await open(other,'/book/');
  await other.locator('#slotList button').first().click();
  const send=async p=>{
   await p.fill('#requestEmail',email);
   await p.check('#consent');
   await p.click('#submitRequest');
   await p.waitForSelector('#done:not(:empty)');
  };
  await send(client);
  const receipt=await client.textContent('#done');
  assert.ok(receipt.includes('Request received')&&await client.isVisible('#save-request'));
  const queue=await clickOwner('Refresh calendar');
  assert.ok(receipt.includes(queue.requests[0].id.slice(0,13)));
  await clickOwner('Reserve time');
  await send(other);
  assert.match(await other.textContent('#done'),/no longer available/);
  await client.reload();
  await client.waitForSelector('#ask-alternative');
  assert.equal(await client.locator('#slotList button').count(),0);
  await clickOwner('Cancel and keep blocked');
  await clickOwner('Reopen');
  await other.reload();
  await other.waitForSelector('#slotList button');
  await clickOwner('Remove');
  await publish('rtt',9,'10:00',12);
  await open(client,'/book/?session=rtt');
  await client.locator('#slotList button').first().click();
  assert.ok((await client.textContent('#requestTitle')).includes('35,000'));
  await send(client);
  assert.match(await client.textContent('#done'),/ and /);
  await clickOwner('Refresh calendar');
  await clickOwner('Reserve time');
  await clickOwner('Cancel and keep blocked');
  await clickOwner('Remove');
  await open(client,'/international/help/?action=withdraw');
  await client.fill('#care-email',email);
  await client.fill('#care-name','Example User');
  await client.fill('#care-reference','Example agreement');
  await client.click('#care-submit');
  await client.waitForSelector('#care-review');
  await client.click('#care-submit');
  await client.waitForSelector('#care-save');
  const received=await clickOwner('Refresh calendar');
  assert.ok((await client.textContent('#care-status')).includes(received.cases[0].id));
  const end=await clickOwner('Close and delete');
  assert.ok(!end.slots.length&&!end.requests.length&&!end.cases.length);
  await owner.click('#logout');
  for(const width of [320,390,768,1440]){
   await client.setViewportSize({width,height:900});
   for(const path of ['/','/sessions/','/sessions/rtt/','/international/','/international/online/','/book/','/international/book/','/help/','/about/','/practice/listening/']){
    await open(client,path);
    await client.evaluate(async()=>{await Promise.all([...document.images].map(i=>{i.loading='eager';return i.decode()}))});
    assert.ok(await client.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),path+' at '+width+'px');
   }
  }
  await open(client,'/');
  await client.locator('.hero [data-quiz]').click();
  for(let i=0;i<5;i++)await client.locator('#questions .options button').first().click();
  await client.locator('#questions a.btn').first().click();
  assert.equal(new URL(client.url()).origin,origin);
  assert.deepEqual(errors,[]);
  console.log(engine.name(),'staging passed');
 }finally{await browser.close()}
}
(async()=>{for(const engine of [chromium,webkit])await run(engine)})().catch(err=>{console.error(err.message);process.exitCode=1});
