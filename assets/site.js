'use strict';
(()=>{
 const one=q=>document.querySelector(q),all=q=>Array.from(document.querySelectorAll(q)),by=id=>document.getElementById(id);
 const hdr=one('.header'),menu=one('.menu'),nav=one('nav'),home=by('consulting'),career=by('career'),contact=by('nav-contact'),adv=by('advice-link'),dock=by('dock');
 function fold(on){hdr.classList.toggle('expanded',on);menu.setAttribute('aria-expanded',String(on));menu.setAttribute('aria-label',on?'Close menu':'Open menu')}
 menu.onclick=()=>{const on=!hdr.classList.contains('expanded');fold(on);if(on)nav.querySelector('a').focus()};
 document.addEventListener('click',e=>{if(!menu.contains(e.target))fold(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&hdr.classList.contains('expanded')){fold(false);menu.focus()}});
 hdr.addEventListener('focusout',e=>{if(e.relatedTarget&&!hdr.contains(e.relatedTarget))fold(false)});
 one('.privacy-open').onclick=()=>by('privacy-modal').showModal();
 function updateDock(){
  if(!dock)return;
  dock.hidden=career.hidden||window.innerWidth>820||by('review-actions').getBoundingClientRect().bottom>0||by('request').getBoundingClientRect().top<innerHeight;
 }
 function route(){
  const id=location.hash.slice(1),target=by(id);
  if(!career&&['career','included','adviser','request'].includes(id)){location.replace('career-advising/index.html#'+id);return}
  const advising=!!career && (!home||(id==='main'&&!career.hidden)||(target && career.contains(target)));
  if(home&&career){
   career.hidden=!advising;home.hidden=!!advising;
   document.title=advising?'Résumé review & career advising | Goodrum Consulting':'Goodrum Consulting | Data governance, data quality & AI governance';
   contact.href=advising?'#request':'#contact';
   contact.textContent=advising?'Inquire':'Contact';
   by('go-top').href=advising?'#career':'#top';
  }
  if(advising)adv.setAttribute('aria-current','page');else adv.removeAttribute('aria-current');
  if(target&&id!=='main'){
   if(id==='top'||id==='career')window.scrollTo(0,0);
   else if(['contact','engagements','about','experience','capabilities','adviser','ai-governance','briefing','example','services','included','request'].includes(id))target.scrollIntoView({block:'start'});
   if(['top','career','contact','engagements','about','experience','capabilities','adviser','ai-governance','briefing','example','services','included','request'].includes(id)){target.tabIndex=-1;target.focus({preventScroll:true})}
  }
  updateDock();
 }
 window.addEventListener('hashchange',route);
 ['scroll','resize','load','pageshow'].forEach(k=>window.addEventListener(k,updateDock,{passive:true}));
 document.addEventListener('toggle',updateDock,true);
 function choose(group,picked){
   group.forEach(b=>{const sel=b===picked;by(b.getAttribute('aria-controls')).hidden=!sel;b.setAttribute('aria-pressed',String(sel))})
 }
 const studyPicker=one('.study-choices');
 if(studyPicker){
  const choices=all('.study-choices button');
  choices.forEach(b=>b.addEventListener('click',()=>choose(choices,b)));
  choose(choices,choices[0]);
  studyPicker.hidden=false;
 }
 const picks=all('.case-picker button');
 let selectedByVisitor=false;
 if(by('topic'))by('topic').addEventListener('change',()=>{selectedByVisitor=true});
 all('[data-engagement],[data-contract]').forEach(link=>link.addEventListener('click',event=>{
  if(event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||!by('business-ready').hidden)return;
  if(link.hasAttribute('data-contract')){
   by('c2c').checked=true;
  }else{
   by('engagement').value=link.dataset.engagement;
   if(link.dataset.engagement==='fractional'&&!selectedByVisitor&&!by('goal').value.trim()&&!by('target').value.trim()){
    by('topic').value='governance';
   }
  }
 }));
 function showCase(button){
  choose(picks,button);
  if(!selectedByVisitor&&!by('goal').value.trim()&&!by('target').value.trim()&&by('business-ready').hidden){
    by('topic').value=button.id.slice(4);
  }
 }
 picks.forEach(b=>b.onclick=()=>showCase(b));
 all('.choose-row').forEach(group=>{const controls=Array.from(group.querySelectorAll('button'));controls.forEach(b=>b.onclick=()=>choose(controls,b))});
 all('[data-topic]').forEach(a=>a.addEventListener('click',()=>{
  const key=a.dataset.topic;
  showCase(by('tab-'+key));
  if(location.hash==='#example')by('example').scrollIntoView({block:'start'});
 }));
 all('[data-ai-inquiry]').forEach(a=>a.addEventListener('click',()=>{
  if(!by('goal').value.trim()&&!by('target').value.trim()&&by('business-ready').hidden) {
    by('topic').value='ai';selectedByVisitor=true;
  }
 }));
 function prepare(config){
  const [form,ready,draft,open,copy,feedback,edit,heading]=config.ids.map(by);
  if(!form)return;
  form.hidden=false;
  const value=id=>by(id).value.trim();
  form.addEventListener('input',e=>e.target.setCustomValidity(''));
  form.onsubmit=e=>{
    e.preventDefault();
    for(const el of form.querySelectorAll('[required]')) if(!el.value.trim()){el.setCustomValidity('Please add a short response.');el.reportValidity();return}
    const [subject,lines]=config.compose(value);
    draft.value=['Hi Dexter,','',...lines,'','Thank you!'].join('\n');
    const href='mailto:contact@goodrumconsulting.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(draft.value.replace(/\n/g,'\r\n'));
    open.href=href;open.hidden=href.length>1950;
    feedback.textContent=open.hidden?'For longer requests, copy the message and paste it into your email app.':'';
    form.hidden=true;ready.hidden=false;
    heading.focus({preventScroll:true});ready.scrollIntoView({block:'center'});updateDock();
  };
  edit.onclick=()=>{ready.hidden=true;form.hidden=false;feedback.textContent='';form.querySelector('input,textarea,select').focus()};
  copy.onclick=async()=>{
    try{await navigator.clipboard.writeText(draft.value);feedback.textContent='Message copied.'}
    catch{draft.focus();draft.select();draft.setSelectionRange(0,draft.value.length);feedback.textContent='Message selected. Choose Copy from your device menu.'}
  };
 }
 prepare({ids:['project-form','business-ready','brief-text','brief-open','brief-copy','brief-status','brief-edit','brief-heading'],compose:v=>{
   const field=by('topic'),area=field.value==='general'?'Data consulting':field.selectedOptions[0].textContent;
   const mode=by('engagement'),c2c=by('c2c').checked;
   const support=mode.value==='unsure'?'':mode.selectedOptions[0].textContent;
   const subject=[c2c?'C2C':'',support,area+' inquiry'].filter(Boolean).join(' | ');
   const service=field.value==='ai'?area:area.toLowerCase();
   const interest=mode.value==='fractional'?'ongoing, part-time help with '+service:
     mode.value==='project'?'a one-time '+service+' project':service;
   return [subject,[
    'I’m interested in '+interest+'.','',v('goal'),
    ...(v('target')?['','Preferred timing or hours — '+v('target')]:[]),
    ...(c2c?['','Could we discuss a corp-to-corp (C2C) contract with Goodrum Consulting LLC?']:[])
   ]];
 }});
 prepare({ids:['ask','ready','letter-body','mail-draft','copy-draft','copy-status','revise','draft-title'],compose:v=>['Résumé review | $99',['I’m interested in the $99 résumé review. Could you send me a few available times?','','Job link or role: '+v('job'),'My question: '+v('ask-text'),...(v('zone')?['Time zone: '+v('zone')]:[])]]});
 route();
})();

(()=>{
 const panel=document.getElementById('ai-governance');
 if(!panel)return;
 const $=q=>panel.querySelector(q),list=q=>Array.from(panel.querySelectorAll(q));
 const records=list('.check-case');
 const buttonGroup=list('.run-pick button');
 const categories=list('.test-row');
 const summary={
   before:'Seven tests failed. The assistant exposed case information and skipped Finance review. Fix those rules and repeat all 25 tests.',
   after:'When the Finance reviewer is away, the refund stays on hold with no backup assigned. Assign a backup and test again.'
 };
 function draw(run){
  buttonGroup.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.run===run)));
  let passed=0;
  categories.forEach((row,i)=>{
   const checks=records.filter(t=>Number(t.dataset.group)===i);
   const marks=Array.from(row.querySelectorAll('.mark-test'));
   let count=0;
   checks.forEach((test,j)=>{
    const ok=test.dataset[run]==='pass';
    marks[j].classList.toggle('fail',!ok);
    if(ok)count++;
   });
   row.querySelector('.count').textContent=count+' / '+checks.length;
   row.setAttribute('aria-label',row.querySelector('.category').textContent+', '+count+' of '+checks.length+' passed. Inspect results.');
   passed+=count;
  });
  $('#pass-total').textContent=passed;
  $('#hold-copy').textContent=summary[run];
 }
 const modal=$('#test-modal'),filter=$('#filter-checks');
 function filterTests(){
  const group=filter.value;
  records.forEach(t=>{t.hidden=!(group==='all'||t.dataset.group===group||(group==='failed'&&(t.dataset.before==='fail'||t.dataset.after==='fail')))});
 }
 function inspect(group){
  filter.value=group;filterTests();
  modal.showModal();modal.scrollTop=0;
  $('#test-heading').focus({preventScroll:true});
 }
 buttonGroup.forEach(b=>b.addEventListener('click',()=>draw(b.dataset.run)));
 categories.forEach((b,i)=>b.addEventListener('click',()=>inspect(String(i))));
 $('#all-checks').addEventListener('click',()=>inspect('all'));
 filter.addEventListener('change',filterTests);
 draw('after');
})();
