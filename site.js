'use strict';
// The email and phone links also work without JavaScript.
const contactLink=document.getElementById('inquiry');
const row=contactLink.parentNode;
const copy=document.createElement('button');
copy.type='button';copy.className='copy';copy.title='Copy email address';
copy.setAttribute('aria-label',copy.title);
copy.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 5V3H3v12h2"/></svg>';
const feedback=document.createElement('span');
feedback.className='copied';feedback.setAttribute('role','status');
row.append(copy);row.parentNode.append(feedback);
let timer;
copy.onclick=async()=>{
  clearTimeout(timer);
  try {await navigator.clipboard.writeText(contactLink.textContent);feedback.textContent='Email address copied.'}
  catch {const r=document.createRange();r.selectNodeContents(contactLink);const sel=window.getSelection();sel.removeAllRanges();sel.addRange(r);feedback.textContent='Email address selected. Choose Copy to save it.'}
  timer=setTimeout(()=>feedback.textContent='',4500);
};

const business=document.getElementById('consulting'),career=document.getElementById('career');
const advice=document.getElementById('advice-link'),contact=document.querySelector('.header .cta');
const title0=document.title;
function navigate(){
 const locationId=location.hash.slice(1);
 const destination=document.getElementById(locationId);
 const advising=!!destination && career.contains(destination);
 business.hidden=advising;
 career.hidden=!advising;
 document.title=advising?'Career advising | Goodrum Consulting':title0;
 if(advising)advice.setAttribute('aria-current','page');
 else advice.removeAttribute('aria-current');
 document.querySelector('.skip').href=advising?'#career':'#main';
 contact.href=advising?'#request':'#contact';
 contact.textContent=advising?'Inquire':'Contact';
 const topLink=document.querySelector('.foot .line');
 topLink.href=advising?'#career':'#top';
 if(locationId==='career'||locationId==='top'){
   if(advising)career.focus({preventScroll:true});
   window.scrollTo(0,0);
 }else if(destination){destination.scrollIntoView({block:'start'})}
}
window.addEventListener('hashchange',navigate);
window.addEventListener('load',()=>{if(location.hash==='#career')window.scrollTo(0,0)},{once:true});
navigate();
