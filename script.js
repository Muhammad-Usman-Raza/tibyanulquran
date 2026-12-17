(() => {
  const settings = window.ACADEMY || {phone:'923077132506', pakistanFee:500, internationalFee:50};
  const root = document.documentElement, language = document.querySelector('#language');
  const menu = document.querySelector('#menu'), nav = document.querySelector('#navigation');
  let lang = 'en';
  const region = document.querySelector('#region'), interest = document.querySelector('#interest');
  const trial = interest?.querySelector('[value="trial"]');
  const params = new URLSearchParams(window.location.search);
  const pageLinks = [...document.querySelectorAll('a[href]')].filter(a => /^(?:index|course|about|fees|payments|admissions|faq|privacy)\.html(?:[?#]|$)/.test(a.getAttribute('href') || '')).map(a => ({a, href:a.getAttribute('href')}));
  function updateTrial() {
    if (!trial || !region) return;
    trial.disabled = region.value === 'international';
    if (trial.disabled && interest.value === 'trial') interest.value = 'admission';
  }
  function whats(message) {
    return 'https://wa.me/' + settings.phone + '?text=' + encodeURIComponent(message);
  }
  function changeLanguage(value) {
    lang = value;
    pageLinks.forEach(({a,href}) => {
      const url = new URL(href, window.location.href);
      url.searchParams.set('lang', lang);
      a.href = url.href;
    });
    try { const current = new URL(window.location.href); current.searchParams.set('lang', lang); window.history.replaceState(null, '', current.href); } catch (_) {}
    root.lang = lang; root.dir = lang === 'ur' ? 'rtl' : 'ltr';
    document.querySelectorAll('[data-en][data-ur]').forEach(node => node.textContent = node.dataset[lang]);
    language.textContent = lang === 'ur' ? 'English' : 'اردو';
    language.setAttribute('aria-label', lang === 'ur' ? 'Switch to English' : 'Switch to Urdu');
    document.querySelectorAll('a.whatsapp').forEach(a => {
      const messages = {
        payment: ['Assalamu Alaikum, please confirm my Tarteel-ul-Quran class fee and payment method.', 'السلام علیکم، براہ کرم ترتیل القرآن کورس کی فیس اور ادائیگی کے طریقے کی تصدیق کر دیں۔'],
        raast: ['Assalamu Alaikum, please share verified Raast payment details or an official merchant QR for the Tarteel-ul-Quran fee.', 'السلام علیکم، ترتیل القرآن کورس کی فیس کے لیے تصدیق شدہ راست آئی ڈی یا آفیشل مرچنٹ کیو آر بتا دیں۔'],
        'international-payment': ['Assalamu Alaikum, I am overseas. Please confirm the available payment method for my Tarteel-ul-Quran course fee.', 'السلام علیکم، میں بیرون ملک ہوں۔ ترتیل القرآن کورس کی فیس ادا کرنے کا دستیاب طریقہ بتا دیں۔'],
        receipt: ['Assalamu Alaikum, I would like to share my payment receipt for the Tarteel-ul-Quran course. Please confirm receipt of the fee.', 'السلام علیکم، میں ترتیل القرآن کورس کی فیس کی رسید بھیجنا چاہتی ہوں۔ براہ کرم فیس وصول ہونے کی تصدیق کر دیں۔'],
        admission: ['Assalamu Alaikum, I would like to learn about admission to the Tarteel-ul-Quran course.', 'السلام علیکم، مجھے ترتیل القرآن کورس میں داخلے کی معلومات چاہیے۔']
      };
      a.href = whats((messages[a.dataset.purpose] || messages.admission)[lang === 'ur' ? 1 : 0]);
    });
  }
  document.querySelectorAll('[data-fee="pakistan"]').forEach(el => el.textContent = settings.pakistanFee);
  document.querySelectorAll('[data-fee="international"]').forEach(el => el.textContent = settings.internationalFee);
  changeLanguage(params.get('lang') === 'ur' ? 'ur' : 'en');
  language.addEventListener('click', () => changeLanguage(lang === 'en' ? 'ur' : 'en'));
  const closeMenu = () => { nav.classList.remove('open'); menu.setAttribute('aria-expanded','false'); };
  menu.addEventListener('click', () => { const open = nav.classList.toggle('open'); menu.setAttribute('aria-expanded', String(open)); });
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
  document.addEventListener('keydown', e => { if(e.key === 'Escape') closeMenu(); });
  if (!region || !interest) return;
  if (['pakistan', 'international'].includes(params.get('region'))) region.value = params.get('region');
  if (['admission', 'trial', 'assistance'].includes(params.get('interest'))) interest.value = params.get('interest');
  region.addEventListener('change', updateTrial);
  document.querySelector('#enquiry').addEventListener('submit', event => {
    event.preventDefault();
    const student = document.querySelector('#student').value;
    const reason = interest.value;
    const teaching = document.querySelector('#teaching-language').value;
    const local = region.value === 'pakistan';
    let message;
    if(lang === 'ur'){
      message = 'السلام علیکم، میں ترتیل القرآن کورس کے بارے میں معلومات چاہتی ہوں۔\nرہائش: ' + (local ? 'پاکستان' : 'بیرون ملک') + '\nطالبہ: ' + (student === 'adult' ? 'اپنے لیے' : 'بچی کے لیے (والدین/سرپرست)') + '\nزبان تدریس: ' + (teaching === 'english' ? 'انگریزی' : 'اردو') + '\nدرخواست: ' + ({admission:'داخلہ اور کلاس کا وقت',trial:'مفت آزمائشی کلاس',assistance:'مالی معاونت'}[reason]) + '\nبراہ کرم دستیاب کلاس اور تفصیلات بتا دیں۔';
    } else {
      message = 'Assalamu Alaikum, I would like information about Tarteel-ul-Quran classes.\nLocation: ' + (local ? 'Pakistan' : 'Outside Pakistan') + '\nStudent: ' + (student === 'adult' ? 'Adult woman' : 'Girl (parent/guardian enquiry)') + '\nPreferred teaching language: ' + (teaching === 'english' ? 'English' : 'Urdu') + '\nEnquiry: ' + ({admission:'Admission and timing',trial:'Free trial class',assistance:'Financial assistance'}[reason]) + '\nPlease share available classes and details.';
    }
    window.open(whats(message), '_blank', 'noopener,noreferrer');
  });
  updateTrial();
})();
