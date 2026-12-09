# Pin 品 — phone-first checkout, client order references, and simple order history

> Supersedes the previous storefront/checkout plan. The frontend checkout and transport
> already exist; this revision changes the reference-code model, the customer-entry flow,
> and narrows the backend to the shapes the business needs now.

## Goal

- Generate the order reference on the client as `DDMM-XXXX-YYY`, where `XXXX` is the last
  four digits of the normalised Malaysian phone number and `YYY` is a random 3-character
  uppercase alphanumeric suffix.
- Keep the reference in `sessionStorage` for the duration of checkout, including page
  refreshes, and remove it when the WhatsApp handoff is triggered so the next order gets a
  fresh code.
- Make phone number the first checkout input, but do **not** look it up or autofill customer
  fields. Every customer fills the form manually; the phone-keyed customer base is only
  written after an order.
- Persist products, a phone-keyed customer base, and a simple order history. Receipts remain
  attached to the order for runner/self-pickup orders.

## Decisions recorded

1. **Length:** the format has 11 alphanumeric characters excluding separators
   (`DDMM` 4 + `XXXX` 4 + `YYY` 3). Displayed with hyphens it is 13 characters:
   `2710-6789-A7K`.
2. **Generation:** client-side, after a valid phone number is entered. The backend validates
   the format and enforces uniqueness; it does not allocate the number.
3. **Collisions:** the backend has a unique constraint on `number`. A collision with another
   customer returns `409`; the client regenerates only the 3-character suffix, updates
   sessionStorage, and retries (maximum 3 attempts).
4. **Idempotency:** `POST /store/pin/orders` is idempotent for the same `number` + phone. A
   refresh-and-resubmit returns the existing order instead of creating a duplicate.
5. **Persistence timing:** the order is created on submit. The same endpoint upserts the
   customer from the order snapshot, so a customer record exists even if the WhatsApp
   handoff is never clicked. The handoff (and the submit-time profile save) refresh the
   record. The reference is cleared at handoff, and also when the confirmed checkout is
   closed/reset.
6. **Payment/receipt:** runner and self-pickup orders keep payment selection and receipt
   upload. Grab / Lalamove orders skip payment in checkout: they are created with
   `pending_delivery_quote`, and Pin WhatsApps the fare before any payment.
7. **Statuses:** `pending_payment`, `pending_delivery_quote`, `paid`, `cancelled`. The admin
   can edit the status from Pin orders. Legacy values remain in the database for old rows
   and are normalised in the admin UI.
8. **Backend scope:** native Medusa products, one custom module holding `PinCustomer` and
   `PinOrder`, and the local file provider for receipts. No draft endpoint, no daily counter,
   no native Medusa basket/shipping/payment flow.
9. **Offline:** checkout still degrades to localStorage. Offline orders/customers are marked
   `synced: false`; there is no automatic background sync in this phase. The WhatsApp message
   still carries the full order.

## Current state (implemented)

- `CheckoutModal.tsx` starts with the phone field and always shows the manually filled
  customer form; there is no customer lookup or autofill. It generates the reference
  client-side and no longer uses a draft endpoint.
- Step 3 is split: runner/self-pickup uses the payment/receipt review layout, while Grab /
  Lalamove shows a fare-quote review and creates a `pending_delivery_quote` order with no
  payment or receipt in checkout.
- The step indicator is centered, and form errors show a summary above the submit button,
  red field outlines, and scroll/focus to the first invalid field.
- Product options and the receipt upload no longer use offscreen hidden inputs, so selecting
  them does not shift the modal layout or scroll the view.
- `lib/pinApi.ts` posts to `POST /orders`, surfaces `ReferenceConflictError`, and keeps the
  local fallbacks.
- `lib/order-reference.ts` owns generation and sessionStorage.
- `WhatsAppOrderDialog.tsx` calls `onHandoff` on both handoff links.
- `createOrder` upserts the customer from the order snapshot. Checkout also fires a
  `saveProfile` on submit (with the street address, even for self-pickup) and again on
  handoff. This fixes the case where an order existed but no customer record did because
  the WhatsApp link was never opened.
- Backend `pin-shop` module, routes, status migration, Malaysia/MYR setup, product seed, Pin
  orders status editor, and Pin customers page are implemented.
- The configured database has the `pin_customer`/`pin_order` tables, the Malaysia/MYR region,
  17 Pin products, and no demo clothing products.
- `/api/pin` and `/api/products` proxies are in use; the publishable key is configured in
  `storefront/.env.local`.
- `src/lib/medusa.ts` now reads Medusa price amounts as major currency units (RM), matching
  the seed and Medusa v2, instead of dividing by 100.
- `/api/products` resolves the Malaysia/MYR region and requests products with `region_id`
  plus `*categories,*variants,*images,metadata`; without a region Medusa returns no prices.
  The storefront maps each backend product back to its stable `pin_id` so choux size,
  flavours, and `#product=` links stay correct.

## Frozen API contract

All browser calls go through `/api/pin/*`; the proxy forwards to `/store/pin/*` and attaches
the publishable key.

| Call | Body / query | Response |
|---|---|---|
| `GET customers?phone=` | normalised phone | `{ found: boolean, profile?: CustomerProfile }` |
| `POST customers` | `CustomerProfile` | `{ profile: CustomerProfile }` |
| `POST orders` | `OrderDraft` (reference already generated) | `{ orderNumber, existing?: boolean }`; `409` on reference conflict |
| `POST orders/{number}/payment-proof` | multipart `file` | `{ url }` |
| `GET orders/{number}` | — | `{ order }` |
| `GET orders?phone=` | optional phone/limit | `{ orders }` |
| `GET uploads/{fileId}` | — | binary stream |

Reference validation: `^\d{4}-\d{4}-[A-Z0-9]{3}$`, and the second group must equal the last
four digits of the normalised `customer_phone`. The server recomputes line subtotals and
validates `subtotal = sum(lineTotal)`; it does not re-price products.

## Frontend tasks

### 1. Reference-code utility

`src/lib/order-reference.ts` provides:

- `generateOrderReference(phone, now = new Date())`
  - `DDMM` from local date, zero-padded.
  - `XXXX` = last four digits of `normaliseMobile(phone)`.
  - `YYY` = 3 characters from `A-Z0-9`, using `crypto.getRandomValues` with a fallback.
- `isValidOrderReference`, `referenceLast4`, `referenceDayMonth`, `referenceBelongsTo`.
- `regenerateSuffix(code)` — keeps `DDMM-XXXX`, replaces `YYY`.
- Session helpers using key `pin_order_reference`:
  `readStoredReference`, `storeReference`, `clearStoredReference`.

### 2. Checkout entry

- Initial step shows the phone field first, then the customer form.
- Do **not** call `lookupProfile` or autofill anything. Existing and new customers fill
  name, street address and postcode manually.
- Generate the reference as soon as the phone is valid:
  - Restore `pin_order_reference` on mount.
  - Reuse it only when its `XXXX` matches the phone and `DDMM` is today.
  - Regenerate when the phone’s last four digits change.
- Keep delivery method, zone/weekday rules, slots, self-pickup, recipient toggle and notes in
  the delivery step.
- The step indicator is centered, not spread across the modal.

### 3. Review, payment, and submit

- Runner / self-pickup: step 3 is ordered as payment method → order summary/price → payment
  instructions and copyable bank/DuitNow details → order ID/reference → receipt upload →
  submit. The copy explicitly says to transfer first, use the order ID as the reference,
  then return to upload the receipt.
- Grab / Lalamove: step 3 is a review only. It explains that the fare is quoted on WhatsApp,
  shows the estimated total, order ID, and a “Confirm order request” button. No payment
  method or receipt is collected.
- On submit:
  1. `submitOrder(order)` → `POST /api/pin/orders`.
  2. On `409`, `regenerateSuffix`, store/update the reference, retry up to 3 times.
  3. For runner/self-pickup only, `uploadReceipt(number, file)`.
  4. Show confirmation; keep the reference in sessionStorage until handoff.
- The backend derives `pending_delivery_quote` for Grab/Lalamove and `pending_payment` for
  other orders. Receipt upload no longer changes status; the admin marks `paid`.
- On the WhatsApp/Instagram handoff:
  1. `saveProfile(profile)` (local write is immediate; POST continues).
  2. `clearStoredReference()`.
  3. Open the link in a new tab.
- Clear the stored reference when the confirmed checkout is closed/reset as a safety net.

### 4. UX and layout fixes

- Product options use real buttons instead of hidden radio/checkbox inputs, so selecting an
  add-on/flavour/size does not scroll the modal or collapse the options pane. The modal has a
  stable height and the options pane scrolls independently on desktop.
- The receipt upload is an invisible file input layered over its label, not a separate
  offscreen `sr-only` input, for the same reason.
- Validation shows per-field red bold messages plus a summary above the submit button. On a
  failed submit, the first `aria-invalid` field is scrolled into view and focused, and its
  outline is red.

### 5. Transport and cleanup

- `src/lib/pinApi.ts`: no `createOrderDraft`; `submitOrder` posts to `orders`; expose
  `ReferenceConflictError`; keep save/upload and localStorage fallbacks. The customer lookup
  API may remain available but is not called by checkout.
- `WhatsAppOrderDialog.tsx`: `onHandoff` is called by both handoff links; copy-only does not
  clear the reference.
- Remove stale draft-ID / `PIN-YYMMDD-####` wording from code and comments.
- `OrderDraft.orderNumber` is the reference; keep `receiptUrl` for the confirmation screen.

## Backend tasks

### 1. One custom module

`src/modules/pin-shop/`:

- `index.ts` — `Module("pinShop", { service: PinShopService })`.
- `service.ts` — `MedusaService({ PinCustomer, PinOrder })` plus `findCustomerByPhone`,
  `getCustomerProfile`, `upsertCustomer`, `createOrder`, `attachReceipt`,
  `findOrderByNumber`, `listOrderHistory`, `listCustomers`, `updateOrderStatus`.
- `models/pin-customer.ts`: `id`, `phone` unique, `name`, `default_address`, `postcode`,
  `zone_id`, `pickup_location_id`, `recipient_name`, `recipient_phone`.
- `models/pin-order.ts`: `id`, `number` unique, `status` (`pending_payment |
  pending_delivery_quote | paid | cancelled`, plus legacy `submitted | payment_submitted |
  completed` for existing rows), `customer_phone`, `name`, `recipient_name`,
  `recipient_phone`, `delivery_method`, `zone_id`, `delivery_address`, `pickup_location`,
  `postcode`, `order_date`, `time_slot`, `line_items` (JSON `{ items: [...] }`), `subtotal`,
  `delivery_fee` nullable, `total` nullable, `payment_method`, `receipt_url`,
  `receipt_file_id`, `receipt_mime_type`, `notes`, `whatsapp_message`.
- Migrations `Migration20261027035932` and `Migration20261027082829` have been generated and
  applied; the second adds the new statuses and default `pending_payment`.

### 2. Routes

- `GET/POST /store/pin/customers` — lookup/upsert by normalised phone. The storefront no
  longer calls the lookup; the endpoint remains for admin/other clients.
- `POST /store/pin/orders`:
  - Validate `^\d{4}-\d{4}-[A-Z0-9]{3}$` and last-four phone match.
  - Same number + phone → return existing order (`existing: true`).
  - Same number, different phone → `409`.
  - Otherwise create `pending_delivery_quote` for Grab/Lalamove or `pending_payment` for
    runner/self-pickup; recompute/validate totals.
  - `payment_method` may be `"pending"` for quote-only orders.
- `GET /store/pin/orders/{number}` and `GET /store/pin/orders?phone=&limit=`.
- `POST /store/pin/orders/{number}/payment-proof` — multer + `uploadFilesWorkflow`; persist
  the receipt but leave the status for the admin to verify and mark `paid`.
- `PATCH /admin/pin/orders/{number}` — set one of `paid`, `pending_delivery_quote`,
  `pending_payment`, `cancelled`.
- `GET /store/pin/uploads/[fileId]` — stream via `getDownloadStream`. Medusa's route linter
  only supports single-bracket dynamic folders, so this is `[fileId]`, not a catch-all.
- Add validators; keep route handlers thin.

### 3. Config, migration, seed

- Registered `pin-shop` and `@medusajs/file` with `file-local` at `:9001/static`;
  `STORE_URL` is documented in `.env.template`.
- `db:generate pinShop` and `db:migrate` have run; the migration applied successfully.
- `initial-data-seed.ts` now targets Malaysia/MYR and no longer seeds clothing products.
- `seed-pin-products.ts` creates the 17 Pin products with MYR prices, categories, images,
  `Pin size` / `Pin portion` options, and metadata. The old demo seed was deleted.
- The store was switched to MYR, a Malaysia/MYR region was created, and the four demo
  clothing products were removed.
- The publishable key is configured in `storefront/.env.local`.
- The legacy Europe/EUR region and empty clothing categories remain in the database; they are
  harmless but can be removed manually later.
- `src/scripts/pin-smoke.ts` exercises customer upsert, order idempotency, `409`, and the
  receipt round-trip against the running backend.
- `src/scripts/pin-backfill-customers.ts` reconstructs customer records from existing Pin
  orders; it was run once for the order created before the upsert fix.

### 4. Minimal history view

Added an admin page at `/app/pin-orders` plus `GET /admin/pin/orders`, listing reference,
phone, customer, date, total, status, receipt link, and the stored WhatsApp message. The
status cell is an editable select (`Pending Payment`, `Pending Delivery Quote`, `Paid`,
`Cancelled`) backed by `PATCH /admin/pin/orders/{number}`; legacy statuses are normalised in
the UI. A second page at `/app/pin-customers` plus `GET /admin/pin/customers` shows the
phone-keyed customer base. The standard Medusa Customers page reads native customers, not
these custom records. No fulfillment workflow.

## Edge cases

- **Reference collision:** `409` → regenerate suffix, retry up to 3.
- **Refresh before handoff:** reference persists; order create is idempotent, no duplicate.
- **Refresh after handoff:** reference cleared; next order gets a new code.
- **Phone change:** last-four change regenerates the reference; no customer lookup runs.
- **Copy-only:** reference remains until confirmation close/reset.
- **No WhatsApp:** Instagram handoff saves the customer and clears the reference.
- **Grab quote:** the storefront creates `pending_delivery_quote`; no payment/receipt is
  collected. Pin updates the fare via WhatsApp and changes the status manually.
- **Backend offline:** local fallback, `synced: false`; no automatic sync.
- **Date rollover:** stored code keeps its original `DDMM` until handoff/clear.
- **At-cost delivery:** nullable fee/total; never coerce to 0.
- **Security:** server validates reference/phone consistency and arithmetic; client prices
  remain a known limitation until repricing/automated payment is added.

## Validation

1. `npm run build` passes for both storefront and backend; `npx tsc --noEmit` passes for the
   storefront.
2. Phone-first UI: the form is always visible and manual; no lookup or autofill occurs.
3. Reference format, session persistence, phone-change regeneration, removal on handoff,
   fresh code for the next order.
4. Same-reference resubmit returns existing; different-phone collision returns `409` and
   retries.
5. Customer upsert on order creation; submit/handoff refresh; a second order starts with an
   empty form (no autofill).
6. Receipt upload/checksum; receipt leaves status at `pending_payment`; >8 MB and traversal
   rejection.
7. Grab order creates `pending_delivery_quote`, skips receipt upload, and shows the quote
   review copy; admin status can be changed to `paid`.
8. Products return 17 Pin items in MYR; the demo clothing products are gone.
9. Admin history lists orders/receipts and status is editable; the Pin customers page lists
   the custom phone-keyed records.
10. `pin-smoke.ts` passed against the running backend: order create without a prior customer
    still produces the customer record, idempotent resubmit, different-phone `409`, receipt
    upload/download byte comparison, `pending_payment` after receipt, and the
    `pending_delivery_quote` Grab status. Test rows were removed afterwards.
11. Headless checkout checks passed: empty submit shows the error summary, marks three
    fields invalid, and focuses the phone field; Grab/Lalamove reaches a quote review with
    no payment/receipt; runner checkout shows payment → summary → instructions → order ID →
    receipt, with the file input layered over its label.
12. Product option buttons no longer create an offscreen-input focus jump; the modal keeps
    its height and the options pane scrolls independently on desktop.

## Open assumptions

- “11-character” excludes the two hyphens; literal format is `DDMM-XXXX-YYY`.
- Suffix uses `A-Z`/`0-9`; backend uniqueness handles collisions.
- Order is created on submit and upserts the customer; submit/handoff refresh the profile.
- Receipt upload remains for runner/self-pickup; Grab/Lalamove is quote-only.
- Offline orders/customers are local-only until a future sync.
- DuitNow QR, bank details, pickup addresses, WhatsApp number, and add-on prices remain
  placeholders pending Pin’s real values.
