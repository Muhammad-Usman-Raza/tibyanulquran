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
// A separate opt-in provider account is required for v1.6.
// Cloudflare controls CF-Connecting-IP on incoming requests; never use X-Forwarded-For
// or a country/IP from query parameters or browser storage.
const networkCache = new Map();
const responseHeaders = {'Cache-Control':'private, no-store, max-age=0','X-Content-Type-Options':'nosniff'};
function unavailable(reason) {
  return Response.json({country:null,fee:null,estimate:null,hifzFee:null,hifzEstimate:null,reason},{headers:responseHeaders});
}
async function checkNetwork(request, env) {
  if (request.cf?.country === 'T1') return 'blocked';
  const key = env?.ACADEMY_PROXYCHECK_KEY?.trim();
  const ip = request.headers.get('CF-Connecting-IP')?.trim();
  if (!key || !ip || !/^[0-9a-fA-F:.]+$/.test(ip) || ip.length > 45) return 'unavailable';
  const now = Date.now();
  for (const [address, entry] of networkCache) if (entry.expires <= now) networkCache.delete(address);
  const cached = networkCache.get(ip);
  if (cached && cached.expires > now) return cached.result;
  try {
    // v2 supports the documented vpn=1 flag and tag=0 (no positive-detection log).
    const url = new URL('https://proxycheck.io/v2/' + encodeURIComponent(ip));
    url.search = new URLSearchParams({key,vpn:'1',tag:'0'}).toString();
    const response = await fetch(url, {cache:'no-store',signal:AbortSignal.timeout(3500)});
    if (!response.ok) return 'unavailable';
    const data = await response.json();
    if (!['ok','warning'].includes(data.status)) return 'unavailable';
    // IPv6 can be normalized by the provider. Only accept one address record.
    const records = Object.entries(data).filter(([k,v]) => /^[0-9a-fA-F:.]+$/.test(k) && v && typeof v === 'object');
    const record = data[ip] || (records.length === 1 ? records[0][1] : null);
    if (!record || !['yes','no'].includes(record.proxy)) return 'unavailable';
    const result = record.proxy === 'yes' ? 'blocked' : 'clear';
    // A short, bounded in-memory cache reduces duplicate page lookups; never return the IP.
    if (networkCache.size >= 1000) networkCache.delete(networkCache.keys().next().value);
    networkCache.set(ip,{result,expires:now+300000});
    return result;
  } catch (_) { return 'unavailable'; }
}
// Fees are only read from private deployment variables. Never use URL parameters,
// client-supplied headers, cookies or a browser-provided country to select a fee.
export async function onRequestGet({request, env}) {
  const network = await checkNetwork(request, env);
  if (network !== 'clear') return unavailable(network === 'blocked' ? 'vpn_or_proxy' : 'network_check_unavailable');
  const candidate = String(request.cf?.country || '').toUpperCase();
  const country = /^[A-Z]{2}$/.test(candidate) && !['XX','T1','ZZ','EU','AP'].includes(candidate) ? candidate : null;
  const local = country === 'PK';
  const readFee = (value, trial) => {
    const amount = typeof value === 'string' && value.trim() ? Number(value) : NaN;
    return country && Number.isFinite(amount) && amount > 0
      ? {amount, currency:local ? 'PKR' : 'USD', trial} : null;
  };
  const fee = readFee(local ? env?.ACADEMY_PAKISTAN_FEE : env?.ACADEMY_INTERNATIONAL_FEE, local);
  // Hifz has its own private deployment variables. It does not inherit the regular fee or trial policy.
  const hifzFee = readFee(local ? env?.ACADEMY_HIFZ_PAKISTAN_FEE : env?.ACADEMY_HIFZ_INTERNATIONAL_FEE, false);
  let estimate = null, hifzEstimate = null;
  const currency = currencies[country];
  if ((fee || hifzFee) && !local && currency && currency !== 'USD' && new URL(request.url).searchParams.get('estimate') === '1') {
    try {
      const rate = await getRate(currency);
      if (rate) {
        if (fee) estimate = {currency, amount:Math.round(fee.amount * rate * 100) / 100};
        if (hifzFee) hifzEstimate = {currency, amount:Math.round(hifzFee.amount * rate * 100) / 100};
      }
    } catch (_) { /* The base fees remain available. */ }
  }
  return Response.json({country,fee,estimate,hifzFee,hifzEstimate},{headers:responseHeaders});
}
