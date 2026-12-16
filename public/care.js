(()=>{
 'use strict';
 const el=id=>document.getElementById(id);
 const clear=el('forget-progress');
 if(clear)clear.onclick=()=>{
  try{
   for(const key of ['personal-week-v1','personal-listening-21-v2'])localStorage.removeItem(key);
   el('forgot').textContent='Saved progress removed from this browser. Close any other checklist tabs before continuing.';
  }catch{el('forgot').textContent='Storage is unavailable. Use your browser’s site data settings to clear it.'}
 };
 const form=el('support-form');
 if(!form)return;
 const type=el('care-kind'),name=el('care-name'),email=el('care-email'),ref=el('care-reference'),submit=el('care-submit'),back=el('care-back'),status=el('care-status'),save=el('care-save');
 const preview=location.protocol==='file:';
 let reviewing=false,busy=false;
 function show(s){status.textContent=s;status.focus()}
 function edit(){
  reviewing=false;status.textContent='';back.hidden=true;el('care-review').hidden=true;
  type.disabled=email.readOnly=name.readOnly=ref.readOnly=false;
  const withdraw=type.value==='withdraw';
  el('withdrawal-fields').hidden=!withdraw;name.required=ref.required=withdraw;
  if(!withdraw)name.value=ref.value='';
  submit.textContent=withdraw?'Review withdrawal':'Send request';
 }
 if(new URLSearchParams(location.search).get('action')==='withdraw')type.value='withdraw';
 type.onchange=edit;back.onclick=()=>{edit();email.focus()};edit();
 if(preview){
  form.hidden=true;status.textContent='This offline preview does not collect information. Use the email link below for a real request.';
 }
 form.onsubmit=async e=>{
  e.preventDefault();if(preview||busy)return;
  const withdraw=type.value==='withdraw',label=type.selectedOptions[0].textContent;
  const client=name.value.trim(),reference=ref.value.trim(),address=email.value.trim();
  if(withdraw&&(!client||!reference)){show('Add the customer name and a booking reference or service and date.');return}
  if(withdraw&&!reviewing){
   el('care-summary').textContent='I, '+client+', withdraw from the agreement for '+reference+'. Reply to '+address+'.';
   el('care-review').hidden=false;back.hidden=false;reviewing=true;
   email.readOnly=ref.readOnly=name.readOnly=type.disabled=true;
   submit.textContent='Confirm withdrawal';submit.focus();return;
  }
  busy=true;submit.disabled=back.disabled=type.disabled=email.readOnly=name.readOnly=ref.readOnly=true;
  status.textContent='Sending…';
  try{
   const res=await fetch('/api/diary',{method:'POST',cache:'no-store',signal:typeof AbortSignal!=='undefined'&&AbortSignal.timeout?AbortSignal.timeout(15000):undefined,headers:{'Content-Type':'application/json'},body:JSON.stringify({op:'support',kind:type.value,email:address,client,reference,confirm:reviewing,notice:'2026-12-16.1'})});
   if(!res.ok||!res.headers.get('content-type')?.includes('application/json'))throw Error();
   const receipt=await res.json();
   if(!receipt.received||!receipt.created||!receipt.ticket)throw Error();
   const info=['Transform with Puja',label,withdraw?'I withdraw from the agreement identified below.':'',client,reference,address,'Received '+new Date(receipt.created).toISOString(),'Reference '+receipt.ticket,'Contact pujasharmaclient.queries@gmail.com'].filter(Boolean).join('\n');
   form.hidden=true;form.reset();el('care-summary').textContent='';
   show('Received. Save a copy for your records.\n'+info);
   save.href='data:text/plain;charset=utf-8,'+encodeURIComponent(info);save.hidden=false;
  }catch{
   show('We could not verify receipt. Email Puja directly using the link below and keep a copy. If you are withdrawing, include the service, date and your name.');
  }finally{
   busy=false;submit.disabled=back.disabled=false;
   if(!reviewing)type.disabled=email.readOnly=name.readOnly=ref.readOnly=false;
  }
 };
})();
