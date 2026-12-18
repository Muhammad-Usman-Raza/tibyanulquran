# Tibyan-ul-Quran Academy — v1.4: regional fees and social launch

## Open and test
Extract the entire archive, then open index.html. All pages are independent HTML files: Home, Course, About, Fees, Payments, Admissions, FAQ and Privacy. The main menu and footer are shared visually; each page shows only the relevant section. No Odoo, Node build step or database is required. Opening index.html locally works; automatic country detection and approximate exchange rates require the Cloudflare Pages Function. The English/Urdu interface choice is preserved in navigation URLs, including local file links. The three-slide home carousel rotates every two seconds, with pause/play and reduced-motion support.
- The Tarteel-ul-Quran course is unchanged: Noorani Qaida, pronunciation and Makharij, complete Quran with Tajweed and Tarteel.
- Five classes per week, approximately 30 minutes, normally after Maghrib Pakistan time. Women and girls only.
- WhatsApp group classes in Urdu or English; individual recitation and corrections. Select preferred teaching language in the admissions form.
- PKR 500 / USD 50 monthly, per student; Pakistan-only free trial and financial aid remain unchanged.
- The old international flyer (Urdu-only teaching) was removed from this version to avoid conflicting information. Link a revised flyer once provided.

## Payments and Raast
The existing original JazzCash, Easypaisa and Meezan Bank QR files are preserved unchanged. Click to view/download the QR. After confirming admission and fee, verify the recipient in the payment app; make the payment in that app. Payment receipts can be shared manually through WhatsApp. No payment transaction happens on the website itself, and the site does not verify receipts automatically.

The Raast option opens an on-site guide instead of automatically opening WhatsApp. Raast is a Pakistani payment network. The teacher can register a Raast ID (mobile number) linked to her Meezan account or share an eligible IBAN. The payer can send through a supported Pakistani bank or wallet app using the registered ID/IBAN without a QR. The receiving account must be confirmed before payment. For an official receive or merchant QR, request it from the bank or appropriate payment provider and verify the recipient by scanning in a supported app. Do not label an unverified bank QR as a Raast merchant QR.

The existing confirmed Raast ID in config.js is preserved. Only change it with the account holder’s confirmation and consent to publish. Optionally place a bank-issued, confirmed QR in assets/payments/raastqr.webp and set raastQr to "assets/payments/raastqr.webp". Neither is required to use the enquiry option; never fabricate an ID or generate an arbitrary QR as a payment code. Use the actual bank/wallet app's recipient confirmation before payment. Verify that the receiving account is permitted for fee collection; ask the bank about merchant onboarding if needed.

Overseas students must confirm a permitted payment channel for tuition from their country. Raast is not a universal international QR checkout. Do not publish personal student records, passwords, OTPs, PINs or payment gateway secrets. Confirm the account holder's consent to publicly displaying recipient QR images.

## Editable settings
config.js: WhatsApp phone number, Pakistan and overseas fees, academy email, confirmed Raast ID and optional verified QR. Keep defaults in script.js consistent. Shared menu, official social links and contact email are included in each HTML document.

## Advertising
The carousel is academy promotion, not paid advertising. The hidden ad placement is retained on the course page. Obtain provider approval and meet child privacy, consent and age-appropriate ad requirements before activating any paid ad scripts. Keep ads away from payment actions. No ad scripts or analytics are loaded by default.

## Deployment
Create a separate GitHub repository (recommended: tibyan-ul-quran-academy) and copy the archive contents to its root. Commit and push to main. Connect an appropriate commercial-service hosting platform such as Cloudflare Pages or Workers static assets, subject to terms and limits. Cloudflare Pages: production branch main, no framework or build command, output directory ".". A Pages project name determines its assigned pages.dev hostname, subject to availability. GitHub repository name and Cloudflare project name need not match. Choose the Pages project name carefully; the assigned subdomain cannot be renamed in place. Custom domains can be linked later. Do not mix with the professional portfolio or commercial Odoo module repository.


## Regional fees
Fees show one card based on country of residence, with a correction selector and no side-by-side prices. The admission form carries the chosen country, exact base monthly fee, student type, teaching language and enquiry in the editable WhatsApp message. Pakistan-only trial is hidden for other countries. The selector uses ISO territory codes; Intl.DisplayNames localizes names in EN and UR.
- PK is charged PKR 500; all other countries are charged USD 50. Supported non-USD currencies get an approximate equivalent when the public exchange-rate provider is available. These estimates are not a new fee or a payment exchange rate. An unavailable estimate does not block admission.
- Cloudflare Pages Function /api/fee reads request.cf.country; a user can correct it. The country selection is remembered in the current tab. Private/no-store API responses avoid mixing visitors' locations. Only /api/fee invokes Functions because _routes.json limits the route. Static assets do not invoke it; the free plan's Function request quota applies. No paid plan or database is required.
- Local files or unavailable country detection ask the visitor to select their country; fee and WhatsApp still work. No geolocation permissions are requested. VPN/IP geolocation cannot prove residence, manual selection is not an access control, and prices remain discoverable in the public source.
- ExchangeRate-API open access attribution is visible whenever an estimate is used. No student data is sent; only a server-side USD rate request is made. The exact fees are in config.js.
- Keep the Google AdSense verification meta and favicon. No ad scripts, paid campaigns, student database or automated payment processing were added.
- Cloudflare Pages Git integration should deploy the main branch with the existing settings. Confirm successful deployment in the Pages dashboard and test country detection on the public site. If the Function is unavailable, the manual selector still works.
