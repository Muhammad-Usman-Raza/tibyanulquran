(() => {
  const settings = window.ACADEMY || {phone:'923077132506', pakistanFee:500, internationalFee:50};
  const root = document.documentElement, language = document.querySelector('#language');
  const menu = document.querySelector('#menu'), nav = document.querySelector('#navigation');
  let lang = 'en';
  const country = document.querySelector('#country'), interest = document.querySelector('#interest');
  const countryCodes = window.ACADEMY_COUNTRIES || [];
  let estimate = null, sequence = 0;
  const trial = interest?.querySelector('[value="trial"]');
  const params = new URLSearchParams(window.location.search);
  const pageLinks = [...document.querySelectorAll('a[href]')].filter(a => /^(?:index|course|about|fees|payments|admissions|faq|privacy)\.html(?:[?#]|$)/.test(a.getAttribute('href') || '')).map(a => ({a, href:a.getAttribute('href')}));
  function updateTrial() {
    if (!trial || !country) return;
    trial.disabled = country.value !== 'PK';
    trial.hidden = trial.disabled;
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
    if (country) { populateCountries(); renderPrice(); }
  }
  document.querySelectorAll('[data-fee="pakistan"]').forEach(el => el.textContent = settings.pakistanFee);
  document.querySelectorAll('[data-fee="international"]').forEach(el => el.textContent = settings.internationalFee);
  const status = document.querySelector('#country-status');
  const feeCard = document.querySelector('#regional-price');
  const admissionFee = document.querySelector('#admission-fee');
  const validCountry = value => countryCodes.includes(value);
  const countryName = code => {
    try { return new Intl.DisplayNames([lang === 'ur' ? 'ur-PK' : 'en'], {type:'region'}).of(code); }
    catch (_) { return code; }
  };
  function setStatus(en, ur) {
    if (!status) return;
    status.dataset.en = en; status.dataset.ur = ur;
    status.textContent = lang === 'ur' ? ur : en;
  }
  function populateCountries() {
    const selected = country.value;
    const first = new Option(lang === 'ur' ? 'اپنا ملک منتخب کریں' : 'Select your country','');
    country.replaceChildren(first);
    const options = countryCodes.map(code => ({code, name:countryName(code)}));
    options.sort((a,b)=>a.name.localeCompare(b.name,lang));
    options.forEach(({code,name}) => country.append(new Option(name,code)));
    country.value = validCountry(selected) ? selected : '';
  }
  function renderPrice() {
    if (!country) return;
    const code = country.value;
    const valid = validCountry(code), local = code === 'PK';
    const fee = local ? settings.pakistanFee : settings.internationalFee;
    const currency = local ? 'PKR' : 'USD';
    const formatFee = currency + ' ' + fee;
    if (feeCard) {
      feeCard.hidden = !valid;
      document.querySelector('#fee-country').textContent = valid ? countryName(code) : '';
      document.querySelector('#fee-currency').textContent = valid ? currency : '';
      document.querySelector('#fee-value').textContent = valid ? fee : '';
      document.querySelector('#trial-note').hidden = !local;
      const a = document.querySelector('#fee-admission'), t = document.querySelector('#fee-trial');
      a.href = 'admissions.html?country=' + encodeURIComponent(code) + '&interest=admission&lang=' + lang;
      t.href = 'admissions.html?country=' + encodeURIComponent(code) + '&interest=trial&lang=' + lang;
      t.hidden = !local;
      const fx = document.querySelector('#fx-estimate');
      fx.hidden = true;
      if (valid && !local && estimate?.country === code && estimate?.currency && Number.isFinite(estimate?.rate) && estimate.rate > 0) {
        try {
          document.querySelector('#fx-value').textContent = '≈ ' + new Intl.NumberFormat(lang === 'ur' ? 'ur-PK' : 'en', {style:'currency',currency:estimate.currency,currencyDisplay:'code',maximumFractionDigits:2}).format(fee * estimate.rate);
          fx.hidden = false;
        } catch (_) {}
      }
    }
    if (admissionFee) {
      admissionFee.hidden = !valid;
      document.querySelector('#admission-fee-value').textContent = valid ? formatFee : '';
    }
    updateTrial();
  }
  function remember(code) {
    try { if(validCountry(code)) sessionStorage.setItem('academy-country',code); else sessionStorage.removeItem('academy-country'); } catch (_) {}
  }
  async function detectOrEstimate(explicit) {
    const job = ++sequence;
    estimate = null;
    if (explicit) {
      country.value = explicit;
      remember(explicit);
      setStatus('Country selected. Change it if needed.', 'ملک منتخب ہے۔ ضرورت ہو تو بدل لیں۔');
      renderPrice();
    }
    if (location.protocol === 'file:' || (explicit && (!feeCard || explicit === 'PK'))) {
      if (!explicit) setStatus('Select your country to see the applicable fee.', 'اپنے ملک کی فیس دیکھنے کے لیے ملک منتخب کریں۔');
      return;
    }
    try {
      const query = new URLSearchParams({estimate:feeCard ? '1':'0'});
      if (explicit) query.set('country',explicit);
      const response = await fetch('/api/fee?' + query, {cache:'no-store',signal:AbortSignal.timeout(5500)});
      if (!response.ok) throw Error('Country lookup unavailable');
      const data = await response.json();
      if(job !== sequence) return;
      if (!validCountry(data.country)) throw Error('Unknown country');
      if (explicit && data.country !== explicit) return;
      country.value = data.country;
      remember(data.country);
      if (data.estimate && data.estimate.currency !== 'USD') estimate = {country:data.country,...data.estimate};
      setStatus(explicit ? 'Country selected. Change it if needed.' : 'Country detected from your network. Change it if needed.', explicit ? 'ملک منتخب ہے۔ ضرورت ہو تو بدل لیں۔' : 'نیٹ ورک سے ملک معلوم کیا گیا ہے۔ ضرورت ہو تو بدل لیں۔');
      renderPrice();
    } catch (_) {
      if (job !== sequence) return;
      if (!explicit) setStatus('Choose your country to see the applicable fee.', 'اپنے ملک کی فیس دیکھنے کے لیے ملک منتخب کریں۔');
    }
  }
  changeLanguage(params.get('lang') === 'ur' ? 'ur' : 'en');
  language.addEventListener('click', () => changeLanguage(lang === 'en' ? 'ur' : 'en'));
  const closeMenu = () => { nav.classList.remove('open'); menu.setAttribute('aria-expanded','false'); };
  menu.addEventListener('click', () => { const open = nav.classList.toggle('open'); menu.setAttribute('aria-expanded', String(open)); });
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
  document.addEventListener('keydown', e => { if(e.key === 'Escape') closeMenu(); });
  if (!country) return;
  let initial = params.get('country') || (params.get('region') === 'pakistan' ? 'PK' : '');
  if (!validCountry(initial)) { try { initial = sessionStorage.getItem('academy-country'); } catch (_) {} }
  country.addEventListener('change', () => {
    const value = country.value;
    if(validCountry(value)) detectOrEstimate(value);
    else { ++sequence; estimate = null; remember(''); setStatus('Select your country to see the applicable fee.', 'اپنے ملک کی فیس دیکھنے کے لیے ملک منتخب کریں۔'); renderPrice(); }
  });
  if (interest && ['admission','trial','assistance'].includes(params.get('interest'))) interest.value = params.get('interest');
  detectOrEstimate(validCountry(initial) ? initial : '');
  if (!interest) return;
  document.querySelector('#enquiry').addEventListener('submit', event => {
    event.preventDefault();
    const student = document.querySelector('#student').value;
    const reason = interest.value;
    const teaching = document.querySelector('#teaching-language').value;
    if (!validCountry(country.value)) { country.reportValidity(); return; }
    const local = country.value === 'PK';
    const residence = countryName(country.value);
    const displayedFee = (local ? 'PKR ' + settings.pakistanFee : 'USD ' + settings.internationalFee);
    let message;
    if(lang === 'ur'){
      message = 'السلام علیکم، میں ترتیل القرآن کورس کے بارے میں معلومات چاہتی ہوں۔\nرہائش: ' + residence + '\nماہانہ فیس فی طالبہ: ' + displayedFee + '\nطالبہ: ' + (student === 'adult' ? 'اپنے لیے' : 'بچی کے لیے (والدین/سرپرست)') + '\nزبان تدریس: ' + (teaching === 'english' ? 'انگریزی' : 'اردو') + '\nدرخواست: ' + ({admission:'داخلہ اور کلاس کا وقت',trial:'مفت آزمائشی کلاس',assistance:'مالی معاونت'}[reason]) + '\nبراہ کرم دستیاب کلاس اور تفصیلات بتا دیں۔';
    } else {
      message = 'Assalamu Alaikum, I would like information about Tarteel-ul-Quran classes.\nLocation: ' + residence + '\nMonthly fee per student: ' + displayedFee + '\nStudent: ' + (student === 'adult' ? 'Adult woman' : 'Girl (parent/guardian enquiry)') + '\nPreferred teaching language: ' + (teaching === 'english' ? 'English' : 'Urdu') + '\nEnquiry: ' + ({admission:'Admission and timing',trial:'Free trial class',assistance:'Financial assistance'}[reason]) + '\nPlease share available classes and details.';
    }
    window.open(whats(message), '_blank', 'noopener,noreferrer');
  });
  updateTrial();
})();
