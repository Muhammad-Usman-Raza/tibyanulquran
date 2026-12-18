// Cloudflare Pages Function. Only /api/fee invokes Workers; static assets stay static.
// Currency estimates are derived for one country at a time; never return raw rate data.
const currencyGroups = {
  USD:'US AS BQ EC FM GU HT MH MP PA PR PW SV TC TL UM VG VI ZW',
  EUR:'AD AT AX BE BL CY DE EE ES FI FR GF GP GR HR IE IT LT LU LV MC ME MF MQ MT NL PM PT RE SI SK SM VA YT XK',
  GBP:'GB GG IM JE', INR:'IN BT', AED:'AE', SAR:'SA', CAD:'CA', AUD:'AU CX CC HM KI NF NR TV', NZD:'NZ CK NU TK PN', QAR:'QA', OMR:'OM', KWD:'KW', BHD:'BH', PKR:'PK', AFN:'AF', BDT:'BD', LKR:'LK', NPR:'NP', MVR:'MV', MYR:'MY', SGD:'SG', IDR:'ID', THB:'TH', PHP:'PH', VND:'VN', JPY:'JP', KRW:'KR', CNY:'CN', HKD:'HK', MOP:'MO', TWD:'TW', BND:'BN', KHR:'KH', LAK:'LA', MMK:'MM', MNT:'MN', KZT:'KZ', UZS:'UZ', KGS:'KG', TJS:'TJ', TMT:'TM', AZN:'AZ', AMD:'AM', GEL:'GE', TRY:'TR', ILS:'IL PS', JOD:'JO', LBP:'LB', IQD:'IQ', IRR:'IR', SYP:'SY', YER:'YE',
  CHF:'CH LI', NOK:'NO SJ BV', SEK:'SE', DKK:'DK FO GL', ISK:'IS', PLN:'PL', CZK:'CZ', HUF:'HU', RON:'RO', BGN:'BG', RSD:'RS', MKD:'MK', ALL:'AL', BAM:'BA', MDL:'MD', UAH:'UA', BYN:'BY', RUB:'RU', EGP:'EG', ZAR:'ZA LS NA', MAD:'MA EH', DZD:'DZ', TND:'TN', LYD:'LY', SDG:'SD', SSP:'SS', ETB:'ET', KES:'KE', UGX:'UG', TZS:'TZ', RWF:'RW', BIF:'BI', DJF:'DJ', ERN:'ER', SOS:'SO', GHS:'GH', NGN:'NG', XOF:'BJ BF CI GW ML NE SN TG', XAF:'CM CF TD CG GQ GA', CDF:'CD', AOA:'AO', MZN:'MZ', ZMW:'ZM', MWK:'MW', BWP:'BW', SZL:'SZ', MGA:'MG', MUR:'MU', SCR:'SC', KMF:'KM', CVE:'CV', GMD:'GM', GNF:'GN', LRD:'LR', SLE:'SL', MRU:'MR', STN:'ST', MXN:'MX', BRL:'BR', ARS:'AR', CLP:'CL', COP:'CO', PEN:'PE', UYU:'UY', PYG:'PY', BOB:'BO', VES:'VE', GYD:'GY', SRD:'SR', CRC:'CR', GTQ:'GT', HNL:'HN', NIO:'NI', BZD:'BZ', JMD:'JM', TTD:'TT', BSD:'BS', BBD:'BB', DOP:'DO', CUP:'CU', XCD:'AG AI DM GD KN LC MS VC', AWG:'AW', XCG:'CW SX', KYD:'KY', BMD:'BM', FKP:'FK', SHP:'SH', FJD:'FJ', PGK:'PG', SBD:'SB', VUV:'VU', WST:'WS', TOP:'TO', XPF:'NC PF WF'
};
const currencies=Object.fromEntries(Object.entries(currencyGroups).flatMap(([currency,codes])=>codes.split(' ').map(code=>[code,currency])));
let rateCache, expiresAt=0;
async function getRate(currency) {
  if (Date.now() >= expiresAt || !rateCache) {
    const response = await fetch('https://open.er-api.com/v6/latest/USD', {
      cf:{cacheEverything:true,cacheTtl:3600},signal:AbortSignal.timeout(3500)
    });
    if (!response.ok) throw Error('Rate provider unavailable');
    const body = await response.json();
    if (body.result !== 'success' || body.base_code !== 'USD' || !body.rates) throw Error('Invalid rates');
    rateCache=body.rates;
    expiresAt=Date.now()+3600000;
  }
  const rate=rateCache[currency];
  return typeof rate==='number' && Number.isFinite(rate) && rate>0 ? rate : null;
}
// Fees are only read from private deployment variables. Never use URL parameters,
// client-supplied headers, cookies or a browser-provided country to select a fee.
export async function onRequestGet({request, env}) {
  const candidate = String(request.cf?.country || '').toUpperCase();
  const country = /^[A-Z]{2}$/.test(candidate) && !['XX','T1','ZZ','EU','AP'].includes(candidate) ? candidate : null;
  const local = country === 'PK';
  const value = local ? env?.ACADEMY_PAKISTAN_FEE : env?.ACADEMY_INTERNATIONAL_FEE;
  const amount = typeof value === 'string' && value.trim() ? Number(value) : NaN;
  const fee = country && Number.isFinite(amount) && amount > 0
    ? {amount, currency:local ? 'PKR' : 'USD', trial:local} : null;
  let estimate = null;
  const currency = currencies[country];
  if (fee && !local && currency && currency !== 'USD' && new URL(request.url).searchParams.get('estimate') === '1') {
    try {
      const rate = await getRate(currency);
      if (rate) estimate = {currency, amount:Math.round(fee.amount * rate * 100) / 100};
    } catch (_) { /* The base fee remains available. */ }
  }
  return Response.json({country,fee,estimate},{headers:{'Cache-Control':'private, no-store, max-age=0','X-Content-Type-Options':'nosniff'}});
}
