const LANGS=['it','en','fr','de','es'];
const PAGE_CONFIG={appsScriptUrl:"https://script.google.com/macros/s/AKfycbxPnGjhNYdSS54OmR8CXjW6tt_HPGbv4X2ul6gNvVSdIV4cBwhxfUjtEzyp7rEicd3Sng/exec",privacyUrl:"https://privacy.fgahousesolutions.workers.dev",privacyUrlEn:"https://privacy.fgahousesolutions.workers.dev"};
const PREVIEW_MODE=false;
let currentLanguage='it',activeCategory='all',submitting=false;
const menu=document.getElementById('languageMenu'),form=document.getElementById('ecosystem-interest-form'),feedback=document.getElementById('submit-feedback'),submitButton=document.getElementById('submit-label');
const t=(key,lang=currentLanguage)=>ECO_TEXT[key]?.[LANGS.indexOf(lang)]??ECO_TEXT[key]?.[0]??'';
function updateLanguage(lang){
 currentLanguage=LANGS.includes(lang)?lang:'it';
 document.documentElement.lang=currentLanguage;document.title=document.body.classList.contains('experience-page') ? t('experienceTitle')+' · House Solutions' : t('heroTitle')+' · House Solutions';
 menu.value=currentLanguage;
 document.querySelectorAll('[data-t]').forEach(x=>{x.textContent=t(x.dataset.t)});
 document.querySelectorAll('[data-alt]').forEach(x=>{x.alt=t(x.dataset.alt)});
 document.querySelectorAll('[data-aria]').forEach(x=>x.setAttribute('aria-label',t(x.dataset.aria)));
 if(feedback&&feedback.dataset.key&&feedback.classList.contains('visible'))feedback.textContent=t(feedback.dataset.key);
 if(submitting&&submitButton)submitButton.textContent=t('sending');
 const ownerNotice=document.getElementById('owner-feedback');if(ownerNotice&&!ownerNotice.hidden)ownerNotice.textContent=t('ownerRequired');
 document.querySelectorAll('[data-page-link]').forEach(a=>{const [path,hash]=a.dataset.pageLink.split('#');a.href=path+'?lang='+encodeURIComponent(currentLanguage)+(hash?'#'+hash:'')});
 document.querySelectorAll('a[data-stays-en]').forEach(a=>{a.href=currentLanguage==='it'?a.dataset.staysIt:a.dataset.staysEn});
 document.querySelectorAll('[data-lang-url]').forEach(a=>{const u=new URL(a.href);u.searchParams.set('lang',currentLanguage);a.href=u.toString()});
 try{localStorage.setItem('fgaEcosystemLang',currentLanguage)}catch(e){}
 try{if(location.protocol!=='file:'){const u=new URL(location.href);u.searchParams.set('lang',currentLanguage);history.replaceState(null,'',u)}}catch(e){}
}
function selectFilter(cat){
 activeCategory=['all','city','sea','hills','mountains','villas'].includes(cat)?cat:'all';
 document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===activeCategory)));
 document.querySelectorAll('[data-category]').forEach(p=>{p.hidden=activeCategory!=='all'&&p.dataset.category!==activeCategory});
}
function showFeedback(type,key){
 feedback.dataset.key=key;feedback.textContent=t(key);feedback.className='submit-feedback visible'+(type?' is-'+type:'');
}
function setSubmittingState(isSubmitting){
 submitting=isSubmitting;submitButton.disabled=isSubmitting;submitButton.setAttribute('aria-busy',String(isSubmitting));submitButton.textContent=t(isSubmitting?'sending':'submit');
}
menu.addEventListener('change',e=>updateLanguage(e.target.value));
document.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>selectFilter(b.dataset.filter)));
let initial=new URLSearchParams(location.search).get('lang');
if(!LANGS.includes(initial)){try{initial=localStorage.getItem('fgaEcosystemLang')}catch(e){}}
if(PREVIEW_MODE&&form){
 const note=document.createElement('p');note.className='preview-note';note.dataset.t='previewNote';form.prepend(note);
}
updateLanguage(initial);selectFilter('all');
if(form)form.addEventListener('submit',async event=>{
 event.preventDefault();
 if(submitting)return;
 const emailConsent=document.getElementById('consent-email').checked;
 const whatsappConsent=document.getElementById('consent-whatsapp').checked;
 const whatsappValue=document.getElementById('lead-whatsapp').value.trim();
 const stayPreferences=Array.from(document.querySelectorAll('input[name="preference[]"]'));
 if(!stayPreferences.some(input=>input.checked)){showFeedback('error','validationPreference');return}
 if(!emailConsent&&!whatsappConsent){showFeedback('error','validationConsent');return}
 if(whatsappConsent&&whatsappValue===''){showFeedback('error','validationWhatsapp');return}
 if(!form.reportValidity()){feedback.classList.remove('visible');return}
 if(PREVIEW_MODE){showFeedback('success','previewFeedback');return}
 if(!PAGE_CONFIG.appsScriptUrl){showFeedback('error','validationEndpoint');return}
 const payload={
  name:document.getElementById('lead-name').value.trim(),
  email:document.getElementById('lead-email').value.trim(),
  whatsapp:whatsappValue,
  stay_preferences:stayPreferences.filter(input=>input.checked).map(input=>input.value),
  consent_email:emailConsent,consent_whatsapp:whatsappConsent,
  source_page:'ecosistema-fga',brand:'FGA House Solutions',form_type:'lead_marketing',privacy_version:'v1',
  submitted_from_url:window.location.href,submitted_at:new Date().toISOString()
 };
 setSubmittingState(true);showFeedback('','sending');
 try{
  await fetch(PAGE_CONFIG.appsScriptUrl,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(payload)});
  form.reset();showFeedback('success','success');
 }catch(e){showFeedback('error','error')}finally{setSubmittingState(false)}
});

// Owner inquiries are sent only as a user-confirmed WhatsApp draft.
// No owner data is stored or submitted to the marketing endpoint.
const ownerForm=document.getElementById('owner-contact-form');
const ownerFeedback=document.getElementById('owner-feedback');
const OWNER_TYPES={apartment:'ownerApartment',house:'ownerHouse',villa:'ownerVilla'};
const OWNER_AVAILABILITY={now:'ownerNow',soon:'ownerSoon',evaluate:'ownerEvaluate'};
const ownerWhatsAppURL=(values,lang=currentLanguage)=>{
 const tl=key=>t(key,lang);
 const lines=[tl('ownerMessage'),'',
  tl('labelName')+': '+values.name,
  tl('ownerCity')+': '+values.city,
  tl('ownerType')+': '+tl(OWNER_TYPES[values.type]),
  tl('ownerAvailability')+': '+tl(OWNER_AVAILABILITY[values.availability])];
 if(values.year)lines.push(tl('ownerYearShort')+': '+values.year);
 if(values.notes)lines.push(tl('ownerNotesShort')+': '+values.notes);
 return 'https://wa.me/393290624796?text='+encodeURIComponent(lines.join('\n'));
};
if(ownerForm)ownerForm.addEventListener('submit',event=>{
 event.preventDefault();
 const value=id=>document.getElementById(id).value.trim();
 const values={name:value('owner-name'),city:value('owner-city'),type:value('owner-type'),availability:value('owner-availability'),year:value('owner-year'),notes:value('owner-notes')};
 if(!values.name||!values.city||!Object.hasOwn(OWNER_TYPES,values.type)||!Object.hasOwn(OWNER_AVAILABILITY,values.availability)){
  ownerFeedback.textContent=t('ownerRequired');ownerFeedback.hidden=false;
  ownerForm.reportValidity();return;
 }
 if(!ownerForm.reportValidity())return;
 ownerFeedback.hidden=true;
 window.open(ownerWhatsAppURL(values),'_blank','noopener,noreferrer');
});
