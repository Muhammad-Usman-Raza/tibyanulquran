(() => {
  const settings = window.ACADEMY || {phone:'923077132506'};
  const root = document.documentElement, language = document.querySelector('#language');
  const menu = document.querySelector('#menu'), nav = document.querySelector('#navigation');
  let lang = 'en';
  const country = document.querySelector('#country'), interest = document.querySelector('#interest');
  const courseChoice = document.querySelector('#course-choice');
  let detected = null, fee = null, estimate = null, hifzFee = null, hifzEstimate = null, detectionFinished = false, networkBlocked = false;
  const selectedCourse = () => courseChoice?.value === 'hifz' ? 'hifz' : 'regular';
  const selectedFee = () => selectedCourse() === 'hifz' ? hifzFee : fee;
  const trial = interest?.querySelector('[value="trial"]');
  const params = new URLSearchParams(window.location.search);
  const pageLinks = [...document.querySelectorAll('a[href]')].filter(a => /^(?:index|course|about|fees|payments|admissions|faq|privacy)\.html(?:[?#]|$)/.test(a.getAttribute('href') || '')).map(a => ({a, href:a.getAttribute('href')}));
  function updateTrial() {
    if (!trial || !country) return;
    trial.disabled = !selectedFee()?.trial;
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
        payment: ['Assalamu Alaikum, please confirm my Quran course fee and payment method.', 'السلام علیکم، براہ کرم قرآنی کورس کی فیس اور ادائیگی کے طریقے کی تصدیق کر دیں۔'],
        raast: ['Assalamu Alaikum, please share verified Raast payment details or an official merchant QR for the Tarteel-ul-Quran fee.', 'السلام علیکم، ترتیل القرآن کورس کی فیس کے لیے تصدیق شدہ راست آئی ڈی یا آفیشل مرچنٹ کیو آر بتا دیں۔'],
        'international-payment': ['Assalamu Alaikum, I am overseas. Please confirm the available payment method for my Tarteel-ul-Quran course fee.', 'السلام علیکم، میں بیرون ملک ہوں۔ ترتیل القرآن کورس کی فیس ادا کرنے کا دستیاب طریقہ بتا دیں۔'],
        receipt: ['Assalamu Alaikum, I would like to share my payment receipt for the Tarteel-ul-Quran course. Please confirm receipt of the fee.', 'السلام علیکم، میں ترتیل القرآن کورس کی فیس کی رسید بھیجنا چاہتی ہوں۔ براہ کرم فیس وصول ہونے کی تصدیق کر دیں۔'],
        admission: ['Assalamu Alaikum, I would like to learn about admission to the Tarteel-ul-Quran course.', 'السلام علیکم، مجھے ترتیل القرآن کورس میں داخلے کی معلومات چاہیے۔']
      };
      a.href = whats((messages[a.dataset.purpose] || messages.admission)[lang === 'ur' ? 1 : 0]);
    });
    if (country) renderPrice();
  }
  const status = document.querySelector('#country-status');
  const feeCard = document.querySelector('#regional-price');
  const hifzCard = document.querySelector('#hifz-fee');
  const admissionFee = document.querySelector('#admission-fee');
  const networkDialog = document.querySelector('#network-dialog');
  document.querySelector('#network-retry')?.addEventListener('click', () => location.reload());
  document.querySelector('#network-close')?.addEventListener('click', () => networkDialog?.close());
  const validCountry = value => typeof value === 'string' && /^[A-Z]{2}$/.test(value) && !['XX','T1','ZZ','EU','AP'].includes(value);
  const countryName = code => {
    try { return new Intl.DisplayNames([lang === 'ur' ? 'ur-PK' : 'en'], {type:'region'}).of(code); }
    catch (_) { return code; }
  };
  function setStatus(en, ur) {
    if (!status) return;
    status.dataset.en = en; status.dataset.ur = ur;
    status.textContent = lang === 'ur' ? ur : en;
  }
  function renderEstimate(containerId, valueId, price, fxData) {
    const fx = document.querySelector(containerId);
    if (!fx) return;
    fx.hidden = true;
    if (price && price.currency === 'USD' && fxData?.currency && Number.isFinite(fxData.amount) && fxData.amount > 0) {
      try {
        document.querySelector(valueId).textContent = '≈ ' + new Intl.NumberFormat(lang === 'ur' ? 'ur-PK' : 'en', {style:'currency',currency:fxData.currency,currencyDisplay:'code',maximumFractionDigits:2}).format(fxData.amount);
        fx.hidden = false;
      } catch (_) {}
    }
  }
  function renderPrice() {
    if (!country) return;
    const valid = validCountry(detected);
    const hasFee = valid && !!fee;
    const local = hasFee && fee.trial === true;
    const hasHifzFee = valid && !!hifzFee;
    const name = document.querySelector('#country-name');
    name.textContent = networkBlocked ? (lang === 'ur' ? 'وی پی این یا پراکسی' : 'VPN or proxy') : valid ? countryName(detected) : detectionFinished
      ? (lang === 'ur' ? 'ملک معلوم نہیں ہو سکا' : 'Country unavailable')
      : (lang === 'ur' ? 'معلوم کیا جا رہا ہے…' : 'Detecting…');
    if (feeCard) {
      feeCard.hidden = !hasFee;
      document.querySelector('#fee-country').textContent = valid ? countryName(detected) : '';
      document.querySelector('#fee-currency').textContent = hasFee ? fee.currency : '';
      document.querySelector('#fee-value').textContent = hasFee ? fee.amount : '';
      document.querySelector('#trial-note').hidden = !local;
      const a = document.querySelector('#fee-admission'), t = document.querySelector('#fee-trial');
      a.href = 'admissions.html?interest=admission&lang=' + lang;
      t.href = 'admissions.html?interest=trial&lang=' + lang;
      t.hidden = !local;
      renderEstimate('#fx-estimate', '#fx-value', hasFee ? fee : null, estimate);
    }
    if (hifzCard) {
      hifzCard.hidden = !hasHifzFee;
      document.querySelector('#hifz-country').textContent = hasHifzFee ? countryName(detected) : '';
      document.querySelector('#hifz-currency').textContent = hasHifzFee ? hifzFee.currency : '';
      document.querySelector('#hifz-value').textContent = hasHifzFee ? hifzFee.amount : '';
      renderEstimate('#hifz-fx-estimate', '#hifz-fx-value', hasHifzFee ? hifzFee : null, hifzEstimate);
    }
    if (admissionFee) {
      const price = selectedFee();
      admissionFee.hidden = !valid || !price;
      document.querySelector('#admission-fee-value').textContent = valid && price ? price.currency + ' ' + price.amount : '';
    }
    updateTrial();
  }
  async function detectCountry() {
    try {
      if (location.protocol === 'file:') throw Error('Live hosting required');
      const response = await fetch('/api/fee?estimate=' + (feeCard ? '1':'0'), {cache:'no-store',signal:AbortSignal.timeout(8500)});
      if (!response.ok) throw Error('Country lookup unavailable');
      const data = await response.json();
      if (data.reason === 'vpn_or_proxy') {
        networkBlocked = true;
        setStatus('VPN or proxy detected. Disable it and reload to view fees, or contact us on WhatsApp.', 'وی پی این یا پراکسی معلوم ہوئی ہے۔ فیس دیکھنے کے لیے اسے بند کر کے صفحہ دوبارہ کھولیں، یا واٹس ایپ پر رابطہ کریں۔');
        if (networkDialog && typeof networkDialog.showModal === 'function' && !networkDialog.open) networkDialog.showModal();
        return;
      }
      if (data.reason === 'network_check_unavailable') {
        setStatus('Network verification is currently unavailable. Please confirm your fee on WhatsApp.', 'نیٹ ورک کی تصدیق فی الحال ممکن نہیں۔ فیس کی تصدیق واٹس ایپ پر کریں۔');
        return;
      }
      if (!validCountry(data.country)) throw Error('Unknown country');
      detected = data.country;
      const validFee = (result, trialAllowed) => result && Number.isFinite(result.amount) && result.amount > 0 &&
          result.currency === (detected === 'PK' ? 'PKR' : 'USD') && result.trial === trialAllowed;
      if (validFee(data.fee, detected === 'PK')) {
        fee = data.fee;
        estimate = data.estimate;
      }
      if (validFee(data.hifzFee, false)) {
        hifzFee = data.hifzFee;
        hifzEstimate = data.hifzEstimate;
      }
      if (fee && hifzFee) {
        setStatus('Country detected automatically from your network. If incorrect, contact us.', 'آپ کے نیٹ ورک سے ملک خودکار طور پر معلوم کیا گیا ہے۔ غلط ہو تو ہم سے رابطہ کریں۔');
      } else if (fee || hifzFee) {
        setStatus('A course fee is currently unavailable. Please confirm it on WhatsApp.', 'ایک کورس کی فیس فی الحال دستیاب نہیں۔ واٹس ایپ پر تصدیق کریں۔');
      } else {
        setStatus('Fee currently unavailable. Please confirm on WhatsApp.', 'فیس فی الحال دستیاب نہیں۔ واٹس ایپ پر تصدیق کریں۔');
      }
    } catch (_) {
      setStatus('Country could not be detected. Please confirm your fee on WhatsApp.', 'ملک معلوم نہیں ہو سکا۔ اپنی فیس کی تصدیق واٹس ایپ پر کریں۔');
    } finally {
      detectionFinished = true;
      renderPrice();
      if (interest && params.get('interest') === 'trial' && selectedFee()?.trial) interest.value = 'trial';
      if (location.hash === '#hifz-fee' && hifzCard && !hifzCard.hidden) hifzCard.scrollIntoView({block:'start'});
    }
  }
  changeLanguage(params.get('lang') === 'ur' ? 'ur' : 'en');
  language.addEventListener('click', () => changeLanguage(lang === 'en' ? 'ur' : 'en'));
  const closeMenu = () => { nav.classList.remove('open'); menu.setAttribute('aria-expanded','false'); };
  menu.addEventListener('click', () => { const open = nav.classList.toggle('open'); menu.setAttribute('aria-expanded', String(open)); });
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
  document.addEventListener('keydown', e => { if(e.key === 'Escape') closeMenu(); });
  if (!country) return;
  try { sessionStorage.removeItem('academy-country'); } catch (_) {}
  if (interest && ['admission','assistance'].includes(params.get('interest'))) interest.value = params.get('interest');
  if (courseChoice && params.get('course') === 'hifz') courseChoice.value = 'hifz';
  courseChoice?.addEventListener('change', renderPrice);
  detectCountry();
  if (!interest) return;
  document.querySelector('#enquiry').addEventListener('submit', event => {
    event.preventDefault();
    const student = document.querySelector('#student').value;
    const price = selectedFee();
    const reason = interest.value === 'trial' && !price?.trial ? 'admission' : interest.value;
    const teaching = document.querySelector('#teaching-language').value;
    const residence = validCountry(detected) ? countryName(detected) : (lang === 'ur' ? 'تصدیق درکار' : 'To be confirmed');
    const displayedFee = price ? price.currency + ' ' + price.amount : (lang === 'ur' ? 'تصدیق درکار' : 'To be confirmed');
    const courseEn = selectedCourse() === 'hifz' ? 'Hifz-ul-Quran (Complete Memorization)' : 'Regular Quran courses (Qaida, Makharij, Tajweed & Tarteel)';
    const courseUr = selectedCourse() === 'hifz' ? 'حفظ القرآن (مکمل قرآن مجید)' : 'عام قرآنی کورسز (قاعدہ، مخارج، تجوید و ترتیل)';
    let message;
    if(lang === 'ur'){
      message = 'السلام علیکم، میں کورس کے بارے میں معلومات چاہتی ہوں۔\nکورس: ' + courseUr + '\nنیٹ ورک سے معلوم شدہ ملک: ' + residence + '\nماہانہ فیس فی طالبہ: ' + displayedFee + '\nطالبہ: ' + (student === 'adult' ? 'اپنے لیے' : 'بچی کے لیے (والدین/سرپرست)') + '\nزبان تدریس: ' + (teaching === 'english' ? 'انگریزی' : 'اردو') + '\nدرخواست: ' + ({admission:'داخلہ اور کلاس کا وقت',trial:'مفت آزمائشی کلاس',assistance:'مالی معاونت'}[reason]) + '\nبراہ کرم دستیاب کلاس اور تفصیلات بتا دیں۔';
    } else {
      message = 'Assalamu Alaikum, I would like information about Quran classes.\nCourse: ' + courseEn + '\nDetected network country: ' + residence + '\nMonthly fee per student: ' + displayedFee + '\nStudent: ' + (student === 'adult' ? 'Adult woman' : 'Girl (parent/guardian enquiry)') + '\nPreferred teaching language: ' + (teaching === 'english' ? 'English' : 'Urdu') + '\nEnquiry: ' + ({admission:'Admission and timing',trial:'Free trial class',assistance:'Financial assistance'}[reason]) + '\nPlease share available classes and details.';
    }
    window.open(whats(message), '_blank', 'noopener,noreferrer');
  });
  updateTrial();
})();
