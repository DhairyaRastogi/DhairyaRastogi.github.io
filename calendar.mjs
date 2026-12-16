// The same synchronous scheduler runs against a Durable Object or the test database.
export const hour=3600000,day=24*hour;
const sizes={coaching:60,meditation:30,rtt:120,private:30};
export function initialise(sql){
 sql.exec('CREATE TABLE IF NOT EXISTS slots(id TEXT PRIMARY KEY,kind TEXT,first INTEGER,second INTEGER,held INTEGER DEFAULT 0)');
 sql.exec('CREATE TABLE IF NOT EXISTS requests(id TEXT PRIMARY KEY,slot TEXT,email TEXT,zone TEXT,market TEXT,created INTEGER,state TEXT)');
 sql.exec('CREATE TABLE IF NOT EXISTS limits(k TEXT PRIMARY KEY,n INTEGER,until_time INTEGER)');
}
export function throttle(sql,k,limit,now){
 sql.exec('DELETE FROM limits WHERE until_time<=?',now);
 sql.exec('INSERT INTO limits VALUES(?,1,?) ON CONFLICT(k) DO UPDATE SET n=n+1',k,now+hour);
 return [...sql.exec('SELECT n FROM limits WHERE k=?',k)][0].n<=limit;
}
const ranges=s=>[s.first,s.second].filter(Boolean).map(t=>[t,t+sizes[s.kind]*60000]);
const clash=(a,b)=>ranges(a).some(([x,y])=>ranges(b).some(([i,j])=>i<y&&x<j));
function valid(t,now){return Number.isSafeInteger(t)&&t%60000===0&&t>now&&t<=now+366*day}
export function schedule(sql,data,admin=false,now=Date.now()){
 const get=(q,...args)=>[...sql.exec(q,...args)];
 const fail=(error,status=400)=>({error,status});
 const {op,id}=data;
 if(!['times','request'].includes(op)&&!admin)return fail('Please sign in.',401);
 sql.exec('DELETE FROM requests WHERE created<? AND state=?',now-30*day,'pending');
 sql.exec('DELETE FROM requests WHERE slot IN (SELECT id FROM slots WHERE MAX(first,second)<?)',now-30*day);
 sql.exec('DELETE FROM slots WHERE MAX(first,second)<?',now-30*day);
 const rows=get('SELECT * FROM slots ORDER BY first');
 const slot=rows.find(s=>s.id===id);
 const open=s=>!s.held&&s.kind!=='private'&&s.first>=now+day;
 if(op==='times')return {slots:rows.filter(open).map(({id,kind,first,second})=>({id,kind,first,second}))};
 if(op==='request'){
  if(!slot||!open(slot)||data.first!==slot.first||data.second!==slot.second||data.kind!==slot.kind)return fail('That time changed. Reload the calendar and choose again.',409);
  if(data.market!=='IN'&&!['coaching','meditation'].includes(slot.kind))return fail('Please ask Puja about eligibility.');
  if(!['IN','US','CA','GB','EU','AE','AU','SG','NZ','ZA','OTHER'].includes(data.market))return fail('Choose a region.');
  const email=typeof data.email==='string'?data.email.trim().toLowerCase():'';
  if(email.length>254||!/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(email)||data.consent!==true)return fail('Please check your email and consent.');
  if(typeof data.zone!=='string'||data.zone.length>64)return fail('Choose a time zone.');
  try{new Intl.DateTimeFormat('en',{timeZone:data.zone})}catch{return fail('Invalid time zone.')}
  if(get('SELECT id FROM requests WHERE email=? AND slot=?',email,id).length)return {received:true};
  const ref=crypto.randomUUID();
  sql.exec("INSERT INTO requests VALUES(?,?,?,?,?,?,'pending')",ref,id,email,data.zone,data.market,now);
  return {received:true};
 }
 if(op==='add'){
  const {kind,first}=data,second=kind==='rtt'?data.second:0;
  if(!Object.hasOwn(sizes,kind)||!valid(first,now)||kind!=='private'&&first<now+day)return fail('Choose a future time within a year. Public appointments need 24 hours’ notice.');
  if(kind==='rtt'&&(!valid(second,now)||second<first+2*hour||second>first+7*day))return fail('Schedule the second two-hour session after intake and within seven days of its start.');
  if(rows.some(s=>clash(s,{kind,first,second})))return fail('One of those times overlaps another appointment.',409);
  sql.exec('INSERT INTO slots VALUES(?,?,?,?,?)',crypto.randomUUID(),kind,first,second,kind==='private'?1:0);
 }else if(op==='confirm'){
  const r=get("SELECT * FROM requests WHERE id=? AND state='pending'",String(id))[0];
  const s=rows.find(x=>x.id===r?.slot);
  if(!s||s.held||s.first<=now)return fail('Time already reserved, withdrawn or passed.',409);
  if(get("SELECT id FROM requests WHERE slot=? AND id<>?",s.id,id).length)return fail('Reply to and dismiss the other requests for this time first.',409);
  sql.exec('UPDATE slots SET held=1 WHERE id=?',s.id);
  sql.exec("UPDATE requests SET state='confirmed' WHERE id=?",id);
 }else if(op==='decline'){
  sql.exec("DELETE FROM requests WHERE id=? AND state='pending'",String(id));
 }else if(op==='hold'||op==='reopen'||op==='remove'){
  if(!slot)return fail('Please reload the schedule.',409);
  if(get('SELECT id FROM requests WHERE slot=?',id).length)return fail('Handle the appointment request first.',409);
  if(op==='remove')sql.exec('DELETE FROM slots WHERE id=?',id);
  else if(slot.kind!=='private')sql.exec('UPDATE slots SET held=? WHERE id=?',op==='hold'?1:0,id);
 }else if(op==='cancel'){
  // Cancelling keeps the time blocked until the owner explicitly reopens it.
  sql.exec("DELETE FROM requests WHERE id=? AND state='confirmed'",String(id));
 }else if(op!=='list')return fail('Unknown action.');
 return {slots:get('SELECT * FROM slots ORDER BY first'),requests:get('SELECT * FROM requests ORDER BY created')};
}
