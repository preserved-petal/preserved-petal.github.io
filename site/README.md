# Preserved Petals — Website

A static catalogue website: browse products, build an order list, and send it straight to WhatsApp for confirmation. Payment is collected manually via UPI after the order is confirmed (see "About payments" below).

## What's inside
- `index.html` — the whole site (one page: hero, catalogue, pricing, how-it-works, contact)
- `css/style.css` — styling
- `js/products.js` — product & category data (generated from the catalogue)
- `js/app.js` — filtering, order list ("cart"), WhatsApp checkout, lightbox
- `images/` — all 87 product photos

## Before you publish — 3 things to edit

1. **WhatsApp number** — in `js/app.js`, line near the top:
   `const WHATSAPP_NUMBER = "919448482206";`
   Update if this isn't the right ordering number.

2. **UPI ID** — in `index.html`, search for `id="upiId"` and replace
   `preservedpetals@upi` with the real UPI ID you want customers paying to.

3. **Prices** — `js/products.js` has a `CATEGORIES` array with a `price` field per
   category (pulled from the pricing sheet shared in the WhatsApp group). Update
   any that have changed.

## How to make it live (pick one — all free)

**Netlify Drop (easiest, ~2 minutes, no account strictly required)**
1. Go to https://app.netlify.com/drop
2. Drag this whole folder onto the page
3. You'll get a live `https://random-name.netlify.app` URL immediately
4. (Optional) Create a free Netlify account to keep the site and add a custom
   domain like `preservedpetals.com`

**GitHub Pages**
1. Create a new GitHub repository and upload all these files
2. Repo Settings → Pages → Deploy from branch → `main` → `/root`
3. Your site goes live at `https://<username>.github.io/<repo>`

**Vercel**
1. https://vercel.com/new → drag-and-drop this folder (or connect a GitHub repo)
2. Live in under a minute, with an auto-generated URL

Any of these also let you attach your own domain name later for a small
yearly registration fee (domain registrars like GoDaddy / Namecheap / Google
Domains — unrelated to hosting, which stays free).

## About payments

This site does **not** take card/UPI payments automatically — there's no
backend. The flow instead is:

1. Customer builds an order list and taps "Send Order Slip on WhatsApp"
2. This opens WhatsApp with a pre-filled message listing every item, quantity,
   and the customer's details
3. You reply on WhatsApp with the final price (since every piece is
   made-to-order and price depends on customisation)
4. Customer pays the advance to your UPI ID shown on the site and sends a
   screenshot to confirm

**If you'd like real one-tap online payment** (customer pays instantly on the
site by card/UPI/netbanking, no manual confirmation), you'd need a payment
gateway account — e.g. Razorpay, Instamojo, or PayU. These require basic
business KYC (PAN, bank account) to set up, which only you can do. Once you
have an account, I can wire in a real "Pay Now" button (Razorpay Payment
Links or Payment Button work well for a small catalogue like this and need
no backend server).

## Notes
- The order list is saved in the visitor's browser (`localStorage`), so it
  survives a page refresh but is specific to that device/browser.
- All images are already compressed for fast loading; total site size is
  under 8 MB.
