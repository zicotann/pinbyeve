# Pinbyeve Wireframe Design Brief

Source: [PROJECT_BRIEF.md](PROJECT_BRIEF.md). This brief tells any designer or generator how to produce wireframe sets for Pin. **No two wireframe sets may be the same.**

## 1. Naming & Location

- Each wireframe set is named `w{number}`: `w1`, `w2`, `w3`, … Never `v1`/`v2`.
- Numbers go up in order and are **never reused**, even if a set is dropped.
- Output goes in `wireframes/w{number}/`.
- Every new set must be added to the [Registry](#7-registry) before it counts as done.

## 2. Format & Fidelity

- **Format:** static HTML/CSS, one file per page, with an `index.html` that links them all. Light JS is allowed only for interactions: cart drawer/sheet, concierge flow, quick-view, annotation toggle.
- **Scope:** each set covers the **full site**: Home, Menu, Product detail, Off-Menu Studio, About, FAQ, Cart. Add a Corporate page if lever L7 calls for one.
- **Viewports:** mobile-first at 375px, plus a desktop view at ≥1280px. Instagram traffic is mostly mobile.
- **Fidelity:** greyscale only, system font, no brand colours or imagery. Structure is what's being compared.
- **Copy:** use real headings and CTAs from the project brief, such as "Have an Off-Menu Vision?", "Monthly Picks", "Message us to find out more" and the USPs. No lorem ipsum in headings or CTAs.
- **Image placeholders:** grey boxes labelled with the shot needed, such as `[cross-section photo]`, `[office table photo]` or `[customer reaction]`.

## 3. Concept (Required)

Each set is built around one **concept**, a one-line thesis about how the site converts visitors. For example:
- *Craving-led*: lead with flavour and texture close-ups and "something good, any day".
- *Occasion-led*: lead with group size, gifting and events.
- *Concierge-first*: the "Help Me Pick" recommender is the front door.
- *Proof-first*: real tables, offices and reactions come before the product.

No two sets may share a concept. Concepts can go beyond these examples.

## 4. Design Levers

Each set picks **one option per lever**. A new set must differ from **every** existing registry row on **at least 3 levers**, and must also have a new concept.

| ID | Lever | Options |
| :-- | :-- | :-- |
| L1 | Navigation | top bar / hamburger / sticky bottom tab bar / split nav |
| L2 | Home hero | craving-led product close-up / Monthly Picks spotlight / concierge prompt / social-proof wall |
| L3 | Menu layout | card grid / editorial list / filter-first catalogue / grouped by occasion |
| L4 | Concierge ("Help Me Pick") | modal quiz / inline step flow / sticky sidebar filter / chat-style |
| L5 | Product detail | full page / quick-view modal / expandable card |
| L6 | Cart | right sidebar drawer / bottom sheet |
| L7 | Corporate placement | inside Off-Menu Studio / its own page |
| L8 | Tone | craving-first / occasion-first / mixed |
| L9 | Social proof placement | dedicated section / mixed through the pages / on product pages |

L7 and L8 match open items 2 and 3 in the project brief. Varying them across sets helps settle those questions.

## 5. Required Elements Checklist

Every set must include all of these, whatever its levers:

- [ ] One-step WhatsApp order CTA, from both product and cart
- [ ] Monthly Picks, highlighted as new for the month. It may include a canapé sample slot (open item 1).
- [ ] "Free dessert" banner on Home with a contact CTA. No dedicated page or form.
- [ ] Collaborations showcase of past corporate and brand work
- [ ] Canapés presented as a **dessert table** (mini choux, roulade slices, tarts, pineapple crumble), enquiry-only, with a "Message us to find out more" CTA and no prices
- [ ] "Have an Off-Menu Vision?" enquiry flow (occasion, budget, references), kept separate from the standard order flow
- [ ] Vibe and group-size filtering, plus a "Help Me Pick" recommender
- [ ] Flavour and texture tags, plus a layer breakdown (Base • Cream • Crunch)
- [ ] Tasting boxes and smaller "just because" formats, shown prominently
- [ ] Sold-out state on at least one product
- [ ] Dietary and ingredient info, lead time and delivery info
- [ ] Real social proof: customer reactions, table and office photos
- [ ] Kitchen philosophy and personal touch from Evelyn and Bryan (About)
- [ ] FAQ: ordering, delivery, others
- [ ] Cart with no payment, account or login UI (v1 scope)

## 6. Deliverables per Set

```
wireframes/w{number}/
  index.html        # links all pages + viewport switch
  home.html, menu.html (optional if the menu lives on Home), product.html, off-menu.html, about.html, faq.html
  corporate.html    # only if L7 = its own page
  README.md
```

- **README.md:** concept, the lever table with chosen values, a short reason for each choice, the checklist from section 5 ticked off, and which open items this set answers and how.
- **Annotation toggle:** a button on each page that shows or hides numbered callouts explaining the main decisions.

## 7. Registry

Add a row before starting a new set. Check it against every row: new concept, and ≥3 lever differences.

| Set | Concept | L1 | L2 | L3 | L4 | L5 | L6 | L7 | L8 | L9 |
| :-- | :-- | :-- | :-- | :-- | :-- | :-- | :-- | :-- | :-- | :-- |
| w1 | Craving-led | top bar | craving close-up | card grid (on Home) | inline step flow | full page | right sidebar drawer | in Off-Menu Studio | craving-first | mixed through pages |
| w2 | Occasion-led | sticky bottom tab bar | social-proof wall | grouped by occasion | modal quiz | quick-view modal | bottom sheet | its own page | occasion-first | dedicated section |
