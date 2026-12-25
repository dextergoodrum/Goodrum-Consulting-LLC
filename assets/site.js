'use strict';
(()=>{
 const one=q=>document.querySelector(q),all=q=>Array.from(document.querySelectorAll(q)),by=id=>document.getElementById(id);
 const hdr=one('.header'),menu=one('.menu'),nav=by('navigation'),toggle=one('.service-toggle'),links=by('service-links'),dock=by('dock');
 const views=all('[data-view]'),portable=views.length>0,body=document.body;
 const pages={home:document.title,services:'Consulting services', 'ai-governance':'AI governance','case-studies':'Case studies','career-advising':'Résumé review & career advising'};
 const legacy={
  services:'services/',engagements:'services/#engagements',capabilities:'services/#capabilities',
  'ai-governance':'ai-governance/',briefing:'ai-governance/#briefing',
  experience:'case-studies/#experience',example:'case-studies/#example',career:'career-advising/',
  included:'career-advising/#included',adviser:'career-advising/#adviser',request:'career-advising/#request'
 };
 function submenu(open){
  links.hidden=!open;
  toggle.setAttribute('aria-expanded',String(open));
 }
 function fold(open){
  hdr.classList.toggle('expanded',open);
  menu.setAttribute('aria-expanded',String(open));
  menu.setAttribute('aria-label',open?'Close menu':'Open menu');
  if(!open)submenu(false);
 }
 toggle.hidden=false;
 toggle.onclick=()=>submenu(links.hidden);
 toggle.addEventListener('keydown',e=>{
  if(e.key==='ArrowDown'){e.preventDefault();submenu(true);links.querySelector('a').focus()}
 });
 menu.onclick=()=>{const open=!hdr.classList.contains('expanded');fold(open);if(open)nav.querySelector('a').focus()};
 document.addEventListener('click',e=>{
  if(e.target.closest('a')||!hdr.contains(e.target))fold(false);
  else if(!e.target.closest('.service-nav'))submenu(false);
 });
 document.addEventListener('keydown',e=>{
  if(e.key!=='Escape')return;
  if(!links.hidden){submenu(false);toggle.focus()}
  else if(hdr.classList.contains('expanded')){fold(false);menu.focus()}
 });
 document.addEventListener('focusin',e=>{
  if(!hdr.contains(e.target))fold(false);
  else if(!e.target.closest('.service-nav'))submenu(false);
 });
 const compact=matchMedia('(max-width: 1120px)');
 compact.addEventListener('change',()=>fold(false));
 one('.privacy-open').onclick=()=>by('privacy-modal').showModal();
 function updateDock(){
  if(!dock)return;
  dock.hidden=body.dataset.page!=='career-advising'||innerWidth>820||by('review-actions').getBoundingClientRect().bottom>0||by('request').getBoundingClientRect().top<innerHeight;
 }
 function choose(group,picked){
  group.forEach(b=>{const sel=b===picked;by(b.getAttribute('aria-controls')).hidden=!sel;b.setAttribute('aria-pressed',String(sel))})
 }
 const studies=all('.study-choices button'),samples=all('.case-picker button');
 [studies,samples,...all('.choose-row').map(g=>Array.from(g.querySelectorAll('button')))].forEach(group=>{
  group.forEach(b=>b.onclick=()=>choose(group,b));
 });
 if(studies.length){choose(studies,studies[0]);one('.study-choices').hidden=false}
 const risks=all('.assessment input');
 function assess(){
  const any=risks.some(box=>box.checked);
  by('risk-hint').hidden=any;
  by('risk-checks').hidden=!any;
  risks.forEach(box=>by('check-'+box.value).hidden=!box.checked);
 }
 risks.forEach(box=>box.addEventListener('change',assess));
 if(risks.length){assess();window.addEventListener('pageshow',assess)}
 function preset(params){
  const sample=samples.find(b=>b.id==='tab-'+params.get('sample'));
  if(sample)choose(samples,sample);
  if(!by('project-form')||!by('business-ready').hidden||by('goal').value.trim()||by('target').value.trim())return;
  const topic=params.get('topic'),mode=params.get('engagement');
  if(['governance','quality','ai'].includes(topic))by('topic').value=topic;
  if(['project','fractional'].includes(mode))by('engagement').value=mode;
  if(params.get('c2c')==='1')by('c2c').checked=true;
 }
 if(!portable)preset(new URLSearchParams(location.search));
 function route(){
  const id=location.hash.slice(1),target=by(id);
  if(!portable&&body.dataset.page==='home'&&!target&&Object.hasOwn(legacy,id)){
   location.replace(legacy[id]);return;
  }
  const isPage=Object.hasOwn(pages,id);
  if(portable){
   let current=isPage?id:target?.closest('[data-view]')?.dataset.view;
   current=current || (id?body.dataset.page:'home');
   views.forEach(view=>{view.hidden=view.dataset.view!==current});
   body.dataset.page=current;
   document.title=pages[current]+(current==='home'?'':' | Goodrum Consulting');
  }
  const page=body.dataset.page;
  const profile=by('founder');
  if(profile&&id==='founder'){
   profile.open=true;
   profile.querySelector('summary').focus({preventScroll:true});
   profile.scrollIntoView({block:'start'});
  }else if(portable&&profile&&page!=='case-studies'){
   profile.open=false;
  }
  const here=(page==='home'&&['about','contact'].includes(id))?id:page;
  all('[data-dest]').forEach(a=>{
   if(a.dataset.dest===here)a.setAttribute('aria-current',page===here?'page':'location');
   else a.removeAttribute('aria-current');
  });
  if(portable&&(!id||isPage)||id==='top'||id==='career'){
   window.scrollTo(0,0);
   if(id)by('main').focus({preventScroll:true});
  }else if(target&&target.matches('main,section,article,#included,#adviser,#request,#demo,#c2c-contracts')&&!target.closest('[hidden]')){
   target.tabIndex=-1;
   target.focus({preventScroll:true});
   target.scrollIntoView({block:'start'});
  }
  updateDock();
 }
 document.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#"]');
  if(!a||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  if(!portable&&a.hash!=='#founder')return;
  if(a.dataset.query)preset(new URLSearchParams(a.dataset.query));
  if(a.hash===location.hash){e.preventDefault();route()}
 });
 window.addEventListener('hashchange',route);
 ['scroll','resize','load','pageshow'].forEach(k=>window.addEventListener(k,updateDock,{passive:true}));
 document.addEventListener('toggle',updateDock,true);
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
