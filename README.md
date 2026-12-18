# Tibyan-ul-Quran Academy — v1.6: optional VPN / proxy guard

## Open and test
Extract the entire archive, then open index.html. All pages are independent HTML files: Home, Course, About, Fees, Payments, Admissions, FAQ and Privacy. The main menu and footer are shared visually; each page shows only the relevant section. No Odoo, Node build step or database is required. Opening index.html locally works; the country and fee display requires the deployed Cloudflare Pages Function. The English/Urdu interface choice is preserved in navigation URLs, including local file links. The three-slide home carousel rotates every two seconds, with pause/play and reduced-motion support.
- The Tarteel-ul-Quran course is unchanged: Noorani Qaida, pronunciation and Makharij, complete Quran with Tajweed and Tarteel.
- Five classes per week, approximately 30 minutes, normally after Maghrib Pakistan time. Women and girls only.
- WhatsApp group classes in Urdu or English; individual recitation and corrections. Separate one-to-one classes can be arranged subject to teacher availability; confirm their timing and fee directly. Select preferred teaching language in the admissions form.
- Monthly group fees per student are configured on the hosting provider. Pakistan-only free trial and financial aid remain unchanged.
- The old international flyer (Urdu-only teaching) was removed from this version to avoid conflicting information. Link a revised flyer once provided.

## Payments and Raast
The existing original JazzCash, Easypaisa and Meezan Bank QR files are preserved unchanged. Click to view/download the QR. After confirming admission and fee, verify the recipient in the payment app; make the payment in that app. Payment receipts can be shared manually through WhatsApp. No payment transaction happens on the website itself, and the site does not verify receipts automatically.

The Raast option opens an on-site guide instead of automatically opening WhatsApp. Raast is a Pakistani payment network. The teacher can register a Raast ID (mobile number) linked to her Meezan account or share an eligible IBAN. The payer can send through a supported Pakistani bank or wallet app using the registered ID/IBAN without a QR. The receiving account must be confirmed before payment. For an official receive or merchant QR, request it from the bank or appropriate payment provider and verify the recipient by scanning in a supported app. Do not label an unverified bank QR as a Raast merchant QR.

The existing confirmed Raast ID in config.js is preserved. Only change it with the account holder’s confirmation and consent to publish. Optionally place a bank-issued, confirmed QR in assets/payments/raastqr.webp and set raastQr to "assets/payments/raastqr.webp". Neither is required to use the enquiry option; never fabricate an ID or generate an arbitrary QR as a payment code. Use the actual bank/wallet app's recipient confirmation before payment. Verify that the receiving account is permitted for fee collection; ask the bank about merchant onboarding if needed.

Overseas students must confirm a permitted payment channel for tuition from their country. Raast is not a universal international QR checkout. Do not publish personal student records, passwords, OTPs, PINs or payment gateway secrets. Confirm the account holder's consent to publicly displaying recipient QR images.

## Editable settings
config.js: WhatsApp phone number, academy email, confirmed Raast ID and optional verified QR. Fee amounts are no longer in public code. Shared menu, official social links and contact email are included in each HTML document.

## Advertising
The carousel is academy promotion, not paid advertising. The hidden ad placement is retained on the course page. Obtain provider approval and meet child privacy, consent and age-appropriate ad requirements before activating any paid ad scripts. Keep ads away from payment actions. No ad scripts or analytics are loaded by default.

## Deployment
Use the existing GitHub repository and Cloudflare Pages project. Copy the archive contents to the repository root, replacing existing website files. Delete the now-unused country-codes.js. Commit and push to main. Cloudflare Pages: production branch main, no framework or build command, output directory ".". A Pages project name determines its assigned pages.dev hostname, subject to availability. GitHub repository name and Cloudflare project name need not match. Choose the Pages project name carefully; the assigned subdomain cannot be renamed in place. Custom domains can be linked later. Do not mix with the professional portfolio or commercial Odoo module repository.


## Regional fees: required Cloudflare setup before deployment
1. In the Cloudflare dashboard, open Workers & Pages, choose the existing academy Pages project, and open Settings > Variables and Secrets. Select Production.
2. Add Text variables `ACADEMY_PAKISTAN_FEE` and `ACADEMY_INTERNATIONAL_FEE`, using the agreed numeric monthly fees (without currency symbols). Values are deliberately not documented here so a new public commit does not expose both fees. Optionally configure Preview separately.
3. Save the variables, then push the updated files to GitHub and allow Cloudflare to redeploy. Verify the latest production deployment.
4. Load the live fees page and admissions page. They should show exactly one detected country, with no dropdown. The fee API at /api/fee always uses the hosting provider's country metadata; country query parameters, browser storage and user-supplied headers do not override it.
5. If country detection is unavailable, or the required fee variable is absent/invalid, the fee remains hidden. Contact on WhatsApp still works. The local index.html preview works for design; open the deployed site to test fees.

PK receives its PKR fee; other detected countries receive the international USD fee, with an approximate local equivalent where supported. Only the relevant fee is returned. No payment or admission is automatically approved; the teacher must confirm the fee and student eligibility. Free trial applies only to eligible Pakistan-based students. UI preferences and WhatsApp drafts are not proof of residence.

Cloudflare country metadata reflects network location, not actual residence. VPNs, proxies, old deployments and the existing public Git history can reveal other prices. Do not promise secrecy or rewrite history as part of this update. The fee endpoint uses private/no-store responses. No new database or paid campaign is necessary. This optional guard requires a separate free ProxyCheck.io account and API key. Pages Functions free-plan limits still apply.

The exchange-rate estimate uses ExchangeRate-API open access attribution; no private student information is sent. Keep the existing favicon and AdSense verification meta. No ad scripts, paid campaigns, student database or automated payment processing were added.

## Optional VPN / proxy guard — activate only after reviewing the provider privacy policy
This is an optional upgrade to v1.5. Register your own free account at https://proxycheck.io/ and review its terms and privacy policy. If you approve sending visitor public IP addresses to this provider, add a Production Secret named `ACADEMY_PROXYCHECK_KEY` to the existing Cloudflare Pages project. Paste your own API key there, never in GitHub, ChatGPT, HTML, JavaScript or README. Keep both existing fee variables unchanged. Deploy v1.6 only after setting the secret. The guard deliberately withholds fees if the key is missing, the service is unavailable, or quota is exhausted; WhatsApp enquiries remain available.
- Positive VPN/proxy results (including Cloudflare Tor code) show an English/Urdu dialog and suppress the fee, FX and trial controls in both pages and the API itself.
- Detection uses the Cloudflare-controlled connecting IP, not a user-supplied country or IP. The service v2 endpoint is queried over HTTPS with vpn=1 and tag=0. Normal responses may be cached in process for up to five minutes to reduce duplicate requests. No IP or API key is sent to the visitor.
- The free registered plan currently allows 1,000 queries/day. Review provider limits and privacy terms periodically. This upgrade does not purchase anything.
- This is imperfect network detection, not proof of residence. Legitimate VPN connections can be flagged, advanced proxies can be missed, and old public Git history or deployments are not retroactively protected. Test VPN on/off by reloading the deployed fee/admissions pages. Keep v1.5 as rollback if you do not want the external provider.
- The policy page has been updated to disclose this third-party network check.
