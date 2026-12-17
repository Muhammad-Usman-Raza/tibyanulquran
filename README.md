# Tibyan-ul-Quran Academy — v1.3

## Open and test
Extract the entire archive, then open index.html. All pages are independent static HTML files: Home, Course, About, Fees, Payments, Admissions, FAQ and Privacy. The main menu and footer are shared visually; each page shows only the relevant section. No server, Odoo or build step is required. The English/Urdu interface choice is preserved in navigation URLs, including local file links. The three-slide home carousel rotates every two seconds, with pause/play and reduced-motion support.
- The Tarteel-ul-Quran course is unchanged: Noorani Qaida, pronunciation and Makharij, complete Quran with Tajweed and Tarteel.
- Five classes per week, approximately 30 minutes, normally after Maghrib Pakistan time. Women and girls only.
- WhatsApp group classes in Urdu or English; individual recitation and corrections. Select preferred teaching language in the admissions form.
- PKR 500 / USD 50 monthly, per student; Pakistan-only free trial and financial aid remain unchanged.
- The old international flyer (Urdu-only teaching) was removed from this version to avoid conflicting information. Link a revised flyer once provided.

## Payments and Raast
The existing original JazzCash, Easypaisa and Meezan Bank QR files are preserved unchanged. Click to view/download the QR. After confirming admission and fee, verify the recipient in the payment app; make the payment in that app. Payment receipts can be shared manually through WhatsApp. No payment transaction happens on the website itself, and the site does not verify receipts automatically.

The Raast option opens an on-site guide instead of automatically opening WhatsApp. Raast is a Pakistani payment network. The teacher can register a Raast ID (mobile number) linked to her Meezan account or share an eligible IBAN. The payer can send through a supported Pakistani bank or wallet app using the registered ID/IBAN without a QR. The receiving account must be confirmed before payment. For an official receive or merchant QR, request it from the bank or appropriate payment provider and verify the recipient by scanning in a supported app. Do not label an unverified bank QR as a Raast merchant QR.

In config.js, raastId is deliberately blank. After the account holder confirms the registered Raast ID, enter it as a string, with her consent to publish. Optionally place a bank-issued, confirmed QR in assets/payments/raastqr.webp and set raastQr to "assets/payments/raastqr.webp". Neither is required to use the enquiry option; never fabricate an ID or generate an arbitrary QR as a payment code. Use the actual bank/wallet app's recipient confirmation before payment. Verify that the receiving account is permitted for fee collection; ask the bank about merchant onboarding if needed.

Overseas students must confirm a permitted payment channel for tuition from their country. Raast is not a universal international QR checkout. Do not publish personal student records, passwords, OTPs, PINs or payment gateway secrets. Confirm the account holder's consent to publicly displaying recipient QR images.

## Editable settings
config.js: WhatsApp phone number, Pakistan and overseas fees, optional confirmed Raast ID and verified QR path. Keep static fallback fee text in fees.html and defaults in script.js consistent. Shared menu and footer are included in each HTML document.

## Advertising
The carousel is academy promotion, not paid advertising. The hidden ad placement is retained on the course page. Obtain provider approval and meet child privacy, consent and age-appropriate ad requirements before activating any paid ad scripts. Keep ads away from payment actions. No ad scripts or analytics are loaded by default.

## Deployment
Create a separate GitHub repository (recommended: tibyan-ul-quran-academy) and copy the archive contents to its root. Commit and push to main. Connect an appropriate commercial-service hosting platform such as Cloudflare Pages or Workers static assets, subject to terms and limits. Cloudflare Pages: production branch main, no framework or build command, output directory ".". A Pages project name determines its assigned pages.dev hostname, subject to availability. GitHub repository name and Cloudflare project name need not match. Choose the Pages project name carefully; the assigned subdomain cannot be renamed in place. Custom domains can be linked later. Do not mix with the professional portfolio or commercial Odoo module repository.
