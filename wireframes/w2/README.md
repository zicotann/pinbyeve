# w2: Occasion-led

**Concept:** Visitors arrive knowing the occasion. Pin converts by matching the table, not by listing products: group size, gifting and events come first, and the craving language supports the choice.

Open `index.html` for the sitemap and a 375 / 1280 viewport switch. Each page is a full site page with the bottom tab bar and footer. Use the **Annotations** button in the top bar to show the numbered decisions.

## Levers

| ID | Lever | Choice | Why |
| :-- | :-- | :-- | :-- |
| L1 | Navigation | sticky bottom tab bar | Mobile-first for Instagram traffic. Menu, Studio, Kitchen, FAQ and Order stay one thumb-tap away on every page. |
| L2 | Home hero | social-proof wall | First-time buyers hesitate with a faceless brand. Real reactions and table photos sit beside the promise before any product. |
| L3 | Menu layout | grouped by occasion | The concept in practice: Just because, Birthdays, Office, Weddings, Gifting. Vibe and serves filters narrow inside the groups. |
| L4 | Concierge | modal quiz | “Help Me Pick” opens over the page from the top bar, Home band and Menu. Three taps: occasion → group size → vibe. |
| L5 | Product detail | quick-view modal | Browsing stays on the Menu; cards open a quick view with tags, Base • Cream • Crunch, add and WhatsApp. `product.html` is the direct-link fallback. |
| L6 | Cart | bottom sheet | Fits the bottom-tab, mobile-first frame. Opens on Add or the Order tab, with qty, remove, subtotal and a prefilled WhatsApp order. |
| L7 | Corporate | its own page | Tests open item 3 against w1: a dedicated corporate entry with collaborations, gifting at scale and the Free dessert banner. |
| L8 | Tone | occasion-first | The concept being tested. Craving tags are supporting detail, not the lead. |
| L9 | Social proof | dedicated section | One “Real tables, real offices” section on Home, plus collaboration proof on Corporate. Not mixed into every product block. |

New concept and nine lever differences from w1.

## Open items answered

1. **Canapé samples in Monthly Picks:** **occasional**, not a regular slot. Home says “this month only” and Menu says “selected months only”. This is the opposite of w1 and gives the comparison a clear answer.
2. **Craving focus vs occasion:** the tone is **occasion-first across the whole site**. Flavour and texture tags appear on cards and in quick view, but the hero, menu groups and CTAs lead with the table and group size.
3. **Corporate placement:** **its own page** (`corporate.html`). Off-Menu Studio links to it; the bottom tab bar keeps Studio as the parent section.

## Required checklist

- [x] One-step WhatsApp order, from product and cart (quick view + cart sheet + product page)
- [x] Monthly Picks highlighted as new (Home + Menu group) with a canapé sample slot
- [x] “Free dessert” banner on Home with a contact CTA. No dedicated page or form
- [x] Collaborations showcase of past corporate and brand work (Corporate)
- [x] Canapés presented as a dessert table: mini choux, roulade slices, tarts, pineapple crumble; enquiry-only, “Message us to find out more”, no prices (Off-Menu)
- [x] “Have an Off-Menu Vision?” enquiry flow with occasion, budget and references, separate from the cart (Off-Menu)
- [x] Vibe and group-size filtering plus a “Help Me Pick” recommender (Menu + modal quiz)
- [x] Flavour and texture tags plus Base • Cream • Crunch (cards, quick view, product page)
- [x] Tasting boxes and smaller “just because” formats shown prominently (Home + Menu)
- [x] Sold-out state: Burnt Basque Cheesecake (Menu, quick view disabled)
- [x] Dietary and ingredient info, lead time and delivery info (product page, FAQ, menu info strip, cart note)
- [x] Real social proof: customer reactions, table and office photos (Home dedicated section)
- [x] Kitchen philosophy and personal touch from Evelyn and Bryan (About + Home teaser)
- [x] FAQ: ordering, delivery, others
- [x] Cart with no payment, account or login UI (v1 scope)

## Interaction notes

- **Bottom tab bar** is the primary navigation on every page. It is fixed, with body padding so it never covers the footer.
- **Quick view:** click a card image or name on Home, Menu or Product. The modal reads the card’s data and offers Add, WhatsApp and a full-page link. Add closes the quick view and opens the cart sheet.
- **Concierge:** “Help Me Pick” resets to step 1 each time. The result changes with occasion, group size and vibe.
- **Filters:** vibe chips and the serves select combine. Groups with no matching card hide; enquiry feature cards hide while a filter is active.
- **Product page:** direct links can carry `?name=&price=&desc=&layers=&tags=`; the page updates, so quick-view “full page” links stay consistent. Without parameters it shows Hojicha Crunch Roulade.
- **Off-menu enquiry:** sends occasion, date, guests, budget, reference file name and idea to WhatsApp. It never touches the cart.
- **Cart:** qty, remove, subtotal and a WEB- reference in the WhatsApp message. Date and fulfilment are included too. No payment, account or login UI.

## Validation

Checked with headless Chromium at **375×844** and **1280×900**: every page has no horizontal overflow and keeps the tab bar visible. Smoke-tested quick view → add → cart, the concierge quiz, vibe/serves filters (including the empty state), product size pricing, quick-view deep links, and the off-menu enquiry message.

## Files

```
index.html      sitemap + viewport switch
home.html       proof-wall hero, occasions, Monthly Picks, Just because, proof, quiz band, Free dessert, kitchen teaser
menu.html       occasion groups + vibe/group-size filters + quick view
product.html    direct-link product page (quick-view fallback)
off-menu.html   Have an Off-Menu Vision? enquiry + dessert tables/canapés
corporate.html  collaborations, corporate formats, Free dessert
about.html      kitchen philosophy and founders
faq.html        ordering, delivery, others
app.js          cart sheet, quick view, quiz, filters, enquiry, annotations
wireframe.css   shared greyscale wireframe styles
```
