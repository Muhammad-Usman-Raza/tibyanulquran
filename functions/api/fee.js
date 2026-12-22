// Universal USD fees. No IP lookup, country detection, VPN detection, proxy service or exchange-rate requests.
export function onRequestGet({env}) {
  function amount(value, fallback) {
    const n = Number(value);
    return typeof value === 'string' && value.trim() && Number.isFinite(n) && n > 0 ? n : fallback;
  }
  return Response.json({
    fee:{currency:'USD',amount:amount(env?.ACADEMY_INTERNATIONAL_FEE,50)},
    hifzFee:{currency:'USD',amount:amount(env?.ACADEMY_HIFZ_INTERNATIONAL_FEE,100)}
  },{headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
}
