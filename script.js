(() => {
  const settings = window.ACADEMY || {phone:'923362223079',regularFee:50,hifzFee:100};
  const root = document.documentElement, language = document.querySelector('#language');
  const menu = document.querySelector('#menu'), nav = document.querySelector('#navigation');
  const params = new URLSearchParams(location.search);
  const pageLinks = [...document.querySelectorAll('a[href]')].filter(a => /^(?:index|course|about|fees|payments|admissions|faq|privacy)\.html(?:[?#]|$)/.test(a.getAttribute('href') || '')).map(a => ({a,href:a.getAttribute('href')}));
  const courseChoice = document.querySelector('#course-choice');
  let lang = params.get('lang') === 'ur' ? 'ur' : 'en';
  let regular = Number(settings.regularFee) || 50, hifz = Number(settings.hifzFee) || 100;
  const whats = message => 'https://wa.me/' + settings.phone + '?text=' + encodeURIComponent(message);
  const messages = {
    admission:['Assalamu Alaikum, I would like to enquire about international Quran classes.','السلام علیکم، مجھے بیرون ملک طلبہ کے لیے قرآنی کلاسوں کی معلومات چاہیے۔'],
    payment:['Assalamu Alaikum, please confirm the fee and supported payment method.','السلام علیکم، براہ کرم فیس اور دستیاب طریقہ ادائیگی کی تصدیق کریں۔'],
    raast:['Assalamu Alaikum, please confirm the registered Raast payment details.','السلام علیکم، براہ کرم تصدیق شدہ راست ادائیگی کی تفصیلات بتائیں۔'],
    'international-payment':['Assalamu Alaikum, I live overseas. Please confirm the supported payment method for Quran tuition.','السلام علیکم، میں بیرون ملک ہوں۔ قرآن کی کلاسز کی فیس ادا کرنے کا دستیاب طریقہ بتائیں۔'],
    receipt:['Assalamu Alaikum, I would like to share my payment receipt privately. Please confirm receipt.','السلام علیکم، میں ادائیگی کی رسید نجی طور پر شیئر کرنا چاہتا/چاہتی ہوں۔ براہ کرم وصولی کی تصدیق کریں۔'],
    progress:['Assalamu Alaikum, I would like to learn about the student progress reports.','السلام علیکم، مجھے طلبہ کی پیش رفت رپورٹس کے بارے میں معلومات چاہیے۔'],
    teacher:['Assalamu Alaikum, please share the teacher qualifications and experience for my selected course.','السلام علیکم، براہ کرم منتخب کورس کے استاد کی اہلیت اور تجربہ بتائیں۔'],
    support:['Assalamu Alaikum, I would like to discuss a question or concern privately.','السلام علیکم، میں ایک سوال یا مسئلے پر نجی بات کرنا چاہتا/چاہتی ہوں۔'],
    assistance:['Assalamu Alaikum, I would like to discuss affordable fee options privately.','السلام علیکم، میں مناسب فیس کے بارے میں نجی گفتگو کرنا چاہتا/چاہتی ہوں۔']
  };
  const selectedAmount = () => courseChoice?.value === 'hifz' ? hifz : regular;
  const format = n => Number(n).toLocaleString('en-US',{maximumFractionDigits:2});
  function renderFees() {
    document.querySelectorAll('[data-price="regular-fee"]').forEach(el => el.textContent = format(regular));
    document.querySelectorAll('[data-price="hifz-fee"]').forEach(el => el.textContent = format(hifz));
    const ad = document.querySelector('#admission-fee-value');
    if (ad) ad.textContent = 'USD ' + format(selectedAmount());
  }
  function changeLanguage(value) {
    lang = value;
    pageLinks.forEach(({a,href}) => {
      const url = new URL(href, location.href);
      if(lang==='ur') url.searchParams.set('lang','ur'); else url.searchParams.delete('lang');
      a.href = url.href;
    });
    try {
      const url = new URL(location.href);
      if(lang==='ur') url.searchParams.set('lang','ur'); else url.searchParams.delete('lang');
      history.replaceState(null,'',url.href);
    } catch (_) {}
    root.lang=lang; root.dir=lang==='ur'?'rtl':'ltr';
    document.querySelectorAll('[data-en][data-ur]').forEach(node => node.textContent=node.dataset[lang]);
    document.querySelectorAll('[data-placeholder-en][data-placeholder-ur]').forEach(node => node.placeholder=node.dataset[lang==='ur'?'placeholderUr':'placeholderEn']);
    language.textContent = lang==='ur'?'English':'اردو';
    language.setAttribute('aria-label',lang==='ur'?'Switch to English':'Switch to Urdu');
    document.querySelectorAll('a.whatsapp').forEach(a => a.href=whats((messages[a.dataset.purpose] || messages.admission)[lang==='ur'?1:0]));
    renderFees();
  }
  if (courseChoice && params.get('course')==='hifz') courseChoice.value='hifz';
  const interest=document.querySelector('#interest');
  if (interest && params.get('interest')==='assistance') interest.value='assistance';
  changeLanguage(lang);
  language.addEventListener('click',()=>changeLanguage(lang==='en'?'ur':'en'));
  const closeMenu=()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded','false');};
  menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));});
  nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
  document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu();});
  courseChoice?.addEventListener('change',renderFees);
  // Local previews already have prices. Production can retain the two existing Cloudflare fee variables.
  if ((courseChoice || document.querySelector('[data-price]')) && /^https?:$/.test(location.protocol)) {
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),3500);
    fetch('/api/fee',{cache:'no-store',signal:controller.signal}).then(r=>{if(!r.ok)throw Error();return r.json();}).then(data=>{
      if(data.fee?.currency==='USD' && Number.isFinite(data.fee.amount) && data.fee.amount>0)regular=data.fee.amount;
      if(data.hifzFee?.currency==='USD' && Number.isFinite(data.hifzFee.amount) && data.hifzFee.amount>0)hifz=data.hifzFee.amount;
      renderFees();
    }).catch(()=>{}).finally(()=>clearTimeout(timeout));
  }
  const form=document.querySelector('#enquiry');
  form?.addEventListener('submit',event=>{
    event.preventDefault();
    if (!form.reportValidity()) return;
    const pick=id=>{const el=document.querySelector(id);return el.options[el.selectedIndex].textContent;};
    const time=document.querySelector('#preferred-time').value.trim();
    const amount='USD '+format(selectedAmount());
    const fields=lang==='ur'?
      ['السلام علیکم، مجھے بیرون ملک طالب علم کے لیے قرآنی کلاس کی معلومات چاہیے۔','کورس: '+pick('#course-choice'),'طالب علم: '+pick('#student'),'زبان: '+pick('#teaching-language'),'ماہانہ فیس: '+amount,'درخواست: '+pick('#interest'),time?'مقامی وقت: '+time:'','براہ کرم اوقات اور حتمی فیس کی تصدیق کریں۔']:
      ['Assalamu Alaikum, I would like to enquire about Quran classes for a student living outside Pakistan.','Course: '+pick('#course-choice'),'Student: '+pick('#student'),'Teaching language: '+pick('#teaching-language'),'Monthly fee: '+amount,'Enquiry: '+pick('#interest'),time?'Preferred local time: '+time:'','Please confirm the available class and final fee.'];
    window.open(whats(fields.filter(Boolean).join('\n')),'_blank','noopener,noreferrer');
  });
})();
