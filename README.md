# Preserved Petals

A responsive, buildless storefront for handcrafted preserved-flower gifts and decor.

Live website: https://preserved-petal.github.io/

## Features

- Silent looping hero video with pause/play, still-poster fallback and reduced-motion support.
- Botanical, Atelier and Modern visual styles, selectable in the footer.
- All 87 original product records and reference photographs.
- Search, category and occasion filters, starting-price sorting and progressive browsing.
- Product previews, saved favourites and an order list with quantities.
- Personalisation and corporate gifting enquiries with quantity, budget and occasion details.
- WhatsApp messages prepared for the customer to review and send.
- Pricing guide, ordering process, story and FAQs.
- Responsive layouts, native accessible dialogs, keyboard navigation and reduced-motion support.

## Local preview

Run `python3 -m http.server 4173 --bind 127.0.0.1` from the repository root, then open http://127.0.0.1:4173/.

No build step or runtime dependencies are required.

## Files

- `index.html`: storefront sections, forms and dialogs.
- `css/style.css`: responsive layout and three visual themes.
- `js/products.js`: original catalogue and category data.
- `js/app.js`: discovery, saved pieces, order list, enquiries and theme switching.
- `images/`: original product photographs and the hero-video poster.
- `videos/preserved-petals-hero.mp4`: web-optimised silent copy of the owner-supplied floral video.
- `favicon.svg`: floral brand icon.
- `qa.cjs`: browser checks for the main customer journeys.

## Content updates

Update product names, photos, categories and starting prices in `js/products.js`. Short editorial display names for selected pieces are in `shortNames` in `js/app.js`; original titles and product IDs remain in details and order messages.

The order and enquiry destination is WhatsApp number `919448482206`. If changing the number, update all `wa.me` links in `index.html` and the `whatsApp` function in `js/app.js`.

## Orders and payments

The order list requests a quote; it does not charge a customer. Customers review and send a prefilled WhatsApp message. The business then confirms personalisation, pricing and delivery, and shares verified UPI payment details for the booking advance. The original example UPI ID is not displayed.

All prices are indicative starting points. Delivery dates, bulk availability, packaging and customisation are confirmed individually. Natural flowers and handmade finishing mean the finished piece can vary from the reference photograph.

Only favourites, product IDs, quantities and visual style are saved in browser storage. Contact details and addresses entered in forms are not saved to local storage or a website backend.

## Browser checks

Install development dependencies with `npm install`, then install Chromium with `npx playwright install chromium`. Start the local preview in one terminal and run `npm test` in another.

Checks cover product assets, search, filters, pagination, favourites, order persistence and quantities, dialogs, three styles, message generation, and layouts at desktop, 390px and 320px widths. The message checks intercept browser window opening; they do not send WhatsApp messages. Preview screenshots are ignored by Git.

## Publishing

This repository keeps the static website at the root for the existing GitHub Pages setup. No Sites hosting manifest, deployment credentials or private workspace files are required.
