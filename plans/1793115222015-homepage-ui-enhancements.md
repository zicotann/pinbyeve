# Homepage UI Enhancements Plan

## Overview
Refinements to the homepage storefront to improve visual hierarchy, space efficiency, and user experience on desktop viewports.

## 1. ProductCard Component Improvements

**File:** `/Users/zico-mba/Sites/pinbyeve/storefront/src/components/ProductCard.tsx`

### Current State
- Card uses `rounded-card` (1.25rem border radius) on container only
- Contains full description text in white area below image
- Action button is separate from card clickability
- Total height varies based on text content

### Changes Required

#### Make entire card clickable
- Wrap entire `<article>` in a `<button>` element with `type="button"`
- Move `onClick={() => onQuickView(product)}` from title to card wrapper
- Apply appropriate accessibility attributes (`aria-label` with product title and price)
- Remove cursor-pointer from individual title
- Ensure focus states work correctly for keyboard navigation

#### Reduce text content
- **Keep:** category label, product title, price section
- **Reduce description:** Truncate to 1-2 lines using `line-clamp-2`
- **Conditionally show flavours/sizes:** Keep the flavour dots or size text but ensure compact display
- **Keep product.note** if present but also truncate with `line-clamp-1`

#### UI adjustments
- Add `cursor-pointer` and `hover:shadow-lift` to card wrapper
- Ensure card has consistent min/max heights for grid alignment
- Reduce padding in content area from `p-5` to `p-4`
- Make border radius consistent on all interactive surfaces

### Expected Outcome
- Cards 20-30% shorter due to reduced text
- Entire card acts as one click target
- Maintains all information hierarchy
- Better grid alignment across rows

---

## 2. Hero Banner Height for Desktop

**File:** `/Users/zico-mba/Sites/pinbyeve/storefront/src/components/Hero.tsx`

### Current State
- Uses `min-h-[80vh]` on mobile, `lg:min-h-[92vh]` on desktop
- Two yellow scalloped strips: `.scallop-top` (top) and `.scallop-bottom` (bottom)
- Content positioned with `justify-end` and padding

### Changes Required

#### Ensure full viewport visibility on desktop
- Change from `lg:min-h-[92vh]` to `lg:h-screen` (100vh) for exact viewport height
- This ensures both scallops are visible without scrolling on desktop
- Keep mobile at `min-h-[80vh]` for flexibility

#### Verify scallop visibility
- Scallop height is 55px each (top and bottom)
- Content padding needs adjustment to account for exact height
- Test that headline + CTAs fit comfortably within viewport

#### Breakpoint consideration
- Apply `h-screen` starting at `lg:` breakpoint (1024px+)
- Below 1024px, allow natural content flow with `min-h-[80vh]`

### Expected Outcome
- Desktop users see complete hero with both yellow strips without scrolling
- Content remains readable and doesn't feel cramped
- Mobile retains flexible height based on content

---

## 3. Featured Menu Section Redesign

**File:** `/Users/zico-mba/Sites/pinbyeve/storefront/src/components/FeaturedMenu.tsx`

### Current State
- Horizontal scrolling card layout on mobile, grid on desktop
- Large lead card (editorial style) + 2×2 grid
- Each card shows full product info with large images
- No background container, flows with page background
- Filter tabs exist but are styled differently from ProductGrid

### Changes Required

#### Container with rounded background card
- Wrap the entire section content in a rounded rectangle card
- Add background color distinct from page: suggest `bg-paper-deep` with `border border-line`
- Apply `rounded-[2rem]` for prominent rounded corners
- Add padding: `p-6 sm:p-8 lg:p-10`
- Apply subtle shadow: `shadow-card`

#### Make section fit desktop viewport
- Section should be viewable without scrolling on desktop (≥1024px)
- Reduce card aspect ratios from `aspect-[4/5]` to `aspect-[3/4]` or similar
- Scale down lead card from `lg:col-span-2 lg:row-span-2` to single row span or remove editorial layout entirely
- Consider simpler uniform grid: `lg:grid-cols-4` or `lg:grid-cols-5` with equal-sized cards

#### Minimal product cards
- **Show only:** product image, name, very short description (line-clamp-1), price
- Remove category label from individual cards (already implied by section)
- Remove the elaborate hover overlay with gradient
- Simplify to clean image + minimal text below
- Size: compact cards, e.g., `aspect-square` or `aspect-[4/5]` at smaller scale

#### Horizontal scrolling filter tags
- Match filter tag style exactly from ProductGrid (line 109-124):
  - Same rounded-full buttons
  - Same border, background, text colors
  - Same active/inactive states
- Wrap tags in horizontal scroll container:
  - Use `scrollbar-none`, `overflow-x-auto`, `flex gap-2`
  - Ensure scroll behavior is smooth within the card boundary

#### Product tags/badges
- Use small badges to show additional info (e.g., "6 pieces", "Featured", "New")
- Position badges on image overlay: top-left or top-right corner
- Keep badges minimal: `text-[10px]`, small padding

#### Click behavior
- Each card opens the same ProductDetailModal (already implemented)
- Maintain proper accessibility and keyboard navigation

### Expected Outcome
- Featured section fits within one viewport on desktop
- Clean, minimal cards with essential info only
- Background card makes section distinct from rest of page
- Horizontal scroll for filters works smoothly within card boundary
- Consistent styling with ProductGrid filter tags

---

## 4. Hide Build a Choux Box Section

**File:** `/Users/zico-mba/Sites/pinbyeve/storefront/src/app/page.tsx`

### Current State
- `<ChouxBoxBuilder products={products} />` renders at line 136
- Shows full choux box builder interface

### Changes Required

#### Comment out or conditionally hide
- Option A: Comment out line 136: `{/* <ChouxBoxBuilder products={products} /> */}`
- Option B: Add conditional render with feature flag for easy toggle later
- Maintain component file for potential future use

### Expected Outcome
- Choux box builder section no longer appears on homepage
- Can be re-enabled easily if needed
- Component remains in codebase

---

## 5. Custom Cake Enquiry Section Redesign

**File:** `/Users/zico-mba/Sites/pinbyeve/storefront/src/components/MenuSections.tsx`

### Current State (CustomCakes component)
- Two-column layout: text left, illustration grid right
- Single CTA button + helper text
- Grid shows 3 cake illustrations
- Uses simple border and padding

### Changes Required

#### Two-column card grid layout
- Wrap section in container with `grid lg:grid-cols-2 gap-6`
- Each column is a separate rounded card

#### Column 1: Cake Idea Card
- Background: `bg-cream` with `border border-line rounded-[2rem]`
- Padding: `p-8 lg:p-10`
- Content:
  - Label: "Made to your reference"
  - Heading: "Got a cake idea in mind?"
  - Description text (keep existing)
  - CTA button: "Start a cake enquiry"
  - Helper text about quote
- Optional: Add one hero cake illustration from the existing grid

#### Column 2: Corporate Orders/Events Card
- Background: distinct color to stand out, suggest `bg-butter/10` with `border border-butter-honey/30 rounded-[2rem]`
- Padding: `p-8 lg:p-10`
- Content:
  - Label: "Bulk orders"
  - Heading: "Corporate orders & Events"
  - Description: Brief text about bulk ordering, corporate events, custom arrangements
  - CTA button: Opens same enquiry modal with context
  - Optional: Icon or illustration for corporate/events theme

#### Styling consistency
- Use same border-radius: `rounded-[2rem]`
- Use same card shadow treatment: `shadow-card`
- Maintain vertical spacing between cards on mobile
- Ensure cards have equal height on desktop with `lg:h-full` or similar

#### Remove existing illustration grid
- Remove or simplify the 3-column cake illustration grid
- Option: Keep one illustration in the cake idea card as visual anchor

### Expected Outcome
- Two distinct, equally-weighted call-to-action cards
- Clear visual separation between personal cake orders and corporate/events
- Cleaner, more focused layout with gaps between cards
- Each card has its own visual identity through background color

---

## Technical Considerations

### Tailwind Classes
All changes use existing Tailwind utilities from `tailwind.config.ts`:
- Colors: `paper`, `paper-deep`, `cream`, `butter`, `taupe`, `ink`, `line`
- Border radius: `rounded-card` (1.25rem), `rounded-[2rem]`
- Shadows: `shadow-card`, `shadow-lift`
- Typography: `font-display`, `font-body`, `label-menu`

### Responsive Breakpoints
- `sm:` 640px
- `md:` 768px
- `lg:` 1024px (primary desktop breakpoint for these changes)
- `xl:` 1280px

### Accessibility
- Maintain ARIA labels and roles
- Ensure keyboard navigation works for all interactive elements
- Preserve focus states with `:focus-visible`
- Keep semantic HTML structure

### Testing Checklist
1. Desktop viewport (≥1024px): verify all sections fit without scroll where specified
2. Tablet viewport (768-1023px): ensure graceful degradation
3. Mobile viewport (<768px): maintain existing mobile-friendly behavior
4. Keyboard navigation: tab through all interactive elements
5. Screen reader: verify ARIA labels and semantic structure
6. Click targets: ensure all clickable areas meet minimum 44×44px size

---

## Implementation Order

1. **ProductCard** - Localized component change, low risk
2. **Hero height** - Simple CSS change, verify visually
3. **Hide ChouxBoxBuilder** - Single line change
4. **CustomCakes redesign** - Moderate complexity, new layout
5. **FeaturedMenu redesign** - Highest complexity, new container + card style

---

## Open Questions

None - all requirements are clear and technically feasible with existing component structure.

---

## Files to Modify

1. `/Users/zico-mba/Sites/pinbyeve/storefront/src/components/ProductCard.tsx`
2. `/Users/zico-mba/Sites/pinbyeve/storefront/src/components/Hero.tsx`
3. `/Users/zico-mba/Sites/pinbyeve/storefront/src/app/page.tsx`
4. `/Users/zico-mba/Sites/pinbyeve/storefront/src/components/MenuSections.tsx`
5. `/Users/zico-mba/Sites/pinbyeve/storefront/src/components/FeaturedMenu.tsx`

---

## Validation

After implementation:
- Run development server: `npm run dev` (or similar)
- Test at localhost on multiple viewport sizes
- Verify no TypeScript/lint errors
- Check accessibility with keyboard navigation
- Verify all click handlers work correctly
- Test modal opening from new card layouts
