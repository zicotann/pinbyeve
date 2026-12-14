# w1: Craving-led

**Concept:** Pin is for when you simply want something good, any day. The site leads with flavour and texture close-ups. Visitors find desserts by sensation (crunchy / creamy / tangy / roasted), not by occasion. Events and corporate are a secondary path through Off-Menu Studio.

Open `index.html` for the sitemap; each page is a full website page with header and footer. Resize the browser to check 390 / 1440. Use the **Annotations** button on any page to show the callouts.

## Levers

| ID | Lever | Choice | Why |
| :-- | :-- | :-- | :-- |
| L1 | Navigation | top bar (sticky; hamburger on mobile) | Standard site header; cart and WhatsApp always visible. Footer holds secondary links. |
| L2 | Home hero | craving-led product close-up | Fits the "lead with cravings" note in the project brief. |
| L3 | Menu layout | card grid on Home | The menu is primary content for F&B, so it sits directly under the hero. Craving chips filter it. |
| L4 | Concierge | inline step flow (on Home) | Three taps, craving → group size → match, with no modal interrupting browsing. |
| L5 | Product detail | full page | Room for the "why we made it" story, layers and dietary info. |
| L6 | Cart | right sidebar drawer | Keeps the menu visible beside the order. Opens on Cart or Add, closes on ✕ / overlay / Esc. Real cart state: qty, remove, subtotal, prefilled WhatsApp link. |
| L7 | Corporate | inside Off-Menu Studio | Keeps the main navigation craving-focused. |
| L8 | Tone | craving-first | This is what the concept is testing. |
| L9 | Social proof | mixed through the pages | A quote sits next to each decision point. |

## Open items answered
1. Canapé samples are a **regular** slot in Monthly Picks.
2. Craving focus sets the tone **across the whole site**.
3. Corporate content lives **inside Off-Menu Studio**.

## Required checklist
- [x] WhatsApp one-step order (cart + product)
- [x] Monthly Picks (Home, with canapé sampler)
- [x] Free dessert banner (Home + Off-Menu)
- [x] Collaborations (Off-Menu)
- [x] Canapés as dessert table, enquiry-only
- [x] "Have an Off-Menu Vision?" enquiry, separate from cart
- [x] Vibe/group filters + Help Me Pick
- [x] Flavour/texture tags + Base • Cream • Crunch
- [x] Tasting box / "just because" formats
- [x] Sold-out state (Home menu: Burnt Basque)
- [x] Dietary, lead time, delivery info
- [x] Social proof
- [x] Kitchen philosophy (About)
- [x] FAQ
- [x] Cart with no payment/account UI

## Cart check
`cart.test.mjs` drives the cart in headless Chromium at 1440×900 and 390×844 (48 assertions: hidden on load, fixed position, open/close paths, add/increment/decrement/remove, subtotal, header count, WhatsApp link, sold-out, product page).

## Interaction check
`site.test.mjs` covers the mobile ☰ menu on every page, a dead-control audit (every button, link and form field must do something) at 1440 and 390, menu filters, the Help me pick flow, the product size picker and the enquiry form → WhatsApp.
