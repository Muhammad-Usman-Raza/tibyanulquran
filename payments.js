(() => {
  const dialog = document.querySelector('#payment-dialog');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  const options = {
    jazz: { name: 'JazzCash', ur: 'جاز کیش', file: 'jazzqr.webp', title: 'HAFIZA AYESHA TARIQ' },
    easy: { name: 'Easypaisa', ur: 'ایزی پیسہ', file: 'easyqr.webp', title: 'HAFIZA AYESHA TARIQ' },
    bank: { name: 'Meezan Bank', ur: 'میزان بینک', file: 'bankqr.webp', title: '' }
  };
  const title = document.querySelector('#pay-dialog-title');
  const image = document.querySelector('#pay-qr');
  const recipient = document.querySelector('#pay-recipient');
  const value = document.querySelector('#pay-title-value');
  const download = document.querySelector('#pay-download');
  const full = document.querySelector('#pay-full');
  const close = document.querySelector('#pay-close');
  const copy = document.querySelector('#pay-copy');
  const status = document.querySelector('#pay-copy-status');
  let selected = null, trigger = null;
  const isUrdu = () => document.documentElement.lang === 'ur';
  function localize() {
    close.setAttribute('aria-label', isUrdu() ? 'بند کریں' : 'Close');
    if (!selected) return;
    title.textContent = isUrdu() ? selected.ur : selected.name;
    image.alt = isUrdu() ? selected.ur + ' ادائیگی کیو آر' : selected.name + ' payment QR code';
    status.textContent = '';
  }
  document.querySelectorAll('[data-pay]').forEach(link => {
    const option = options[link.dataset.pay];
    if (!option) return; // Raast remains a WhatsApp enquiry until a verified QR is supplied.
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      selected = option;
      trigger = link;
      const path = 'assets/payments/' + option.file;
      image.src = path;
      image.hidden = false;
      download.href = path;
      full.href = path;
      download.download = option.file;
      recipient.hidden = !option.title;
      value.textContent = option.title;
      copy.hidden = !option.title;
      localize();
      dialog.showModal();
      close.focus();
    });
  });
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    if (trigger) trigger.focus();
    selected = null;
  });
  document.querySelector('#language').addEventListener('click', localize);
  copy.addEventListener('click', async () => {
    if (!selected || !selected.title) return;
    try {
      await navigator.clipboard.writeText(selected.title);
      status.textContent = isUrdu() ? 'نام کاپی ہو گیا۔' : 'Account title copied.';
    } catch (_) {
      const range = document.createRange();
      range.selectNodeContents(value);
      const selection = window.getSelection();
      selection.removeAllRanges(); selection.addRange(range);
      status.textContent = isUrdu() ? 'نام منتخب ہے؛ اسے کاپی کریں۔' : 'Account title selected; copy it manually.';
    }
  });
})();

(() => {
  const guide = document.querySelector('#raast-help');
  if (!guide) return;
  const link = document.querySelector('[data-pay="raast"]');
  const id = String(window.ACADEMY?.raastId || '').trim();
  link.addEventListener('click', () => { guide.open = true; });
  if (window.location.hash === '#raast-help') guide.open = true;
  const qr = String(window.ACADEMY?.raastQr || '').trim();
  if (/^assets\/payments\/[a-zA-Z0-9_-]+\.(?:webp|png|jpg|jpeg)$/.test(qr)) {
    const qrImage = document.querySelector('#raast-qr-image');
    const qrPanel = document.querySelector('#raast-qr-panel');
    qrImage.addEventListener('load', () => {
      qrPanel.hidden = false;
      document.querySelector('#raast-pending').hidden = true;
    });
    qrImage.addEventListener('error', () => { qrPanel.hidden = true; });
    document.querySelector('#raast-qr-download').href = qr;
    qrImage.src = qr;
  }
  if (!id) return;
  const panel = document.querySelector('#raast-id-panel');
  const value = document.querySelector('#raast-id-value');
  const status = document.querySelector('#raast-copy-status');
  value.textContent = id;
  panel.hidden = false;
  document.querySelector('#raast-pending').hidden = true;
  document.querySelector('#raast-copy').addEventListener('click', async () => {
    const ur = document.documentElement.lang === 'ur';
    try {
      await navigator.clipboard.writeText(id);
      status.textContent = ur ? 'آئی ڈی کاپی ہو گئی۔' : 'Raast ID copied.';
    } catch (_) {
      const range = document.createRange(); range.selectNodeContents(value);
      const selection = window.getSelection(); selection.removeAllRanges(); selection.addRange(range);
      status.textContent = ur ? 'آئی ڈی منتخب ہے؛ اسے کاپی کریں۔' : 'Raast ID selected; copy it manually.';
    }
  });
})();

