import type { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, MedusaError } from "@medusajs/framework/utils"
import { PIN_SHOP_MODULE } from "../modules/pin-shop"
import type PinShopService from "../modules/pin-shop/service"

const BASE = "http://localhost:9001"
const PHONE = "60123456789"
const OTHER_PHONE = "60111236789"

function fail(message: string): never {
  throw new MedusaError(MedusaError.Types.UNEXPECTED_STATE, message)
}

async function main({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const service = container.resolve(PIN_SHOP_MODULE) as PinShopService

  const { data: keys } = await query.graph({
    entity: "api_key",
    fields: ["id", "token", "type", "revoked_at"],
  })
  const key = keys.find(
    (entry) => entry.type === "publishable" && !entry.revoked_at
  )?.token

  if (!key) {
    throw new MedusaError(
      MedusaError.Types.NOT_FOUND,
      "No publishable API key. Run the initial data seed first."
    )
  }

  const headers = {
    "content-type": "application/json",
    "x-publishable-api-key": key,
  }

  const request = async (path: string, init: RequestInit = {}) => {
    const response = await fetch(`${BASE}${path}`, {
      ...init,
      headers: { ...headers, ...(init.headers ?? {}) },
    })
    const text = await response.text()
    let body: unknown = null
    try {
      body = text ? JSON.parse(text) : null
    } catch {
      body = text
    }
    return { response, body }
  }

  const reference = "2710-6789-TST"
  const grabReference = "2710-6789-GRP"
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  const date = tomorrow.toISOString().slice(0, 10)

  // Start clean so the order-create step is the only thing that can create the
  // customer record.
  for (const orderNumber of [reference, grabReference]) {
    const previousOrder = await service.findOrderByNumber(orderNumber)
    if (previousOrder) await service.deletePinOrders(previousOrder.id)
  }
  const previousCustomer = await service.findCustomerByPhone(PHONE)
  if (previousCustomer) await service.deletePinCustomers(previousCustomer.id)

  const profile = {
    name: "Pin Smoke Test",
    phone: PHONE,
    addressLine: "1 Test Road",
    postcode: "40170",
    zoneId: "subang-jaya",
    pickupLocationId: undefined,
    recipientName: "Pin Smoke Test",
    recipientPhone: "+60 12-345 6789",
  }

  const order = {
    orderNumber: reference,
    name: profile.name,
    phone: PHONE,
    phoneDisplay: "+60 12-345 6789",
    deliveryMethod: "personal_runner",
    zoneId: "subang-jaya",
    addressLine: profile.addressLine,
    postcode: profile.postcode,
    recipientName: profile.recipientName,
    recipientPhone: profile.recipientPhone,
    date,
    notes: "smoke test",
    lines: [
      {
        title: "Mini Choux Box",
        quantity: 1,
        unitPrice: 42,
        lineTotal: 42,
        flavours: ["Vanilla"],
        addOns: [],
      },
    ],
    subtotal: 42,
    deliveryFee: 4,
    total: 46,
    paymentMethod: "bank_transfer",
    whatsappMessage: "smoke test",
    createdAt: new Date().toISOString(),
  }

  const created = await request("/store/pin/orders", {
    method: "POST",
    body: JSON.stringify(order),
  })
  if (!created.response.ok) {
    fail(`Order create failed: ${JSON.stringify(created.body)}`)
  }
  if ((created.body as { orderNumber?: string })?.orderNumber !== reference) {
    fail(`Order create returned the wrong reference: ${JSON.stringify(created.body)}`)
  }

  const lookup = await request(`/store/pin/customers?phone=${PHONE}`)
  if (!lookup.response.ok || !(lookup.body as { found?: boolean })?.found) {
    fail(`Order did not create the customer record: ${JSON.stringify(lookup.body)}`)
  }

  const duplicate = await request("/store/pin/orders", {
    method: "POST",
    body: JSON.stringify(order),
  })
  if (!duplicate.response.ok) {
    fail(`Order idempotency failed: ${JSON.stringify(duplicate.body)}`)
  }

  const conflict = await request("/store/pin/orders", {
    method: "POST",
    body: JSON.stringify({ ...order, phone: OTHER_PHONE, phoneDisplay: "+60 11-1236 789" }),
  })
  if (conflict.response.status !== 409) {
    fail(`Expected 409 for a different phone, got ${conflict.response.status}`)
  }

  const png = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Wl2nGQAAAAASUVORK5CYII=",
    "base64"
  )
  const form = new FormData()
  form.append("file", new Blob([png], { type: "image/png" }), "smoke.png")
  form.append("orderNumber", reference)

  const upload = await fetch(`${BASE}/store/pin/orders/${reference}/payment-proof`, {
    method: "POST",
    headers: { "x-publishable-api-key": key },
    body: form,
  })
  const uploadBody = (await upload.json()) as { url?: string; error?: string }
  if (!upload.ok || !uploadBody.url) {
    fail(`Receipt upload failed: ${JSON.stringify(uploadBody)}`)
  }

  const filename = uploadBody.url.split("/static/")[1] ?? uploadBody.url.split("/").pop()
  if (!filename) fail("Receipt URL did not include a filename.")

  const download = await fetch(
    `${BASE}/store/pin/uploads/${encodeURIComponent(filename)}`,
    { headers: { "x-publishable-api-key": key } }
  )
  const downloaded = Buffer.from(await download.arrayBuffer())
  if (!download.ok || !downloaded.equals(png)) {
    fail("Receipt download did not match the uploaded bytes.")
  }

  const stored = await service.findOrderByNumber(reference)
  if (!stored || stored.status !== "pending_payment") {
    fail("Order status did not stay at pending_payment after the receipt.")
  }

  const grabOrder = {
    ...order,
    orderNumber: grabReference,
    deliveryMethod: "grab_lalamove",
    timeSlot: "10:00",
    deliveryFee: "at_cost",
    total: null,
    paymentMethod: "pending",
    whatsappMessage: "smoke grab",
  }
  const grab = await request("/store/pin/orders", {
    method: "POST",
    body: JSON.stringify(grabOrder),
  })
  if (!grab.response.ok) {
    fail(`Grab order create failed: ${JSON.stringify(grab.body)}`)
  }
  const storedGrab = await service.findOrderByNumber(grabReference)
  if (!storedGrab || storedGrab.status !== "pending_delivery_quote") {
    fail("Grab order did not create a pending_delivery_quote status.")
  }

  const markedPaid = await service.updateOrderStatus(grabReference, "paid")
  if (markedPaid.status !== "paid") {
    fail("Order status could not be updated to paid.")
  }

  logger.info(
    "Pin smoke test passed: customer, order idempotency, 409, receipt round-trip, quote status."
  )

  await service.deletePinOrders(stored.id)
  await service.deletePinOrders(storedGrab.id)
  const customerRow = await service.findCustomerByPhone(PHONE)
  if (customerRow) await service.deletePinCustomers(customerRow.id)
  logger.info("Smoke-test rows removed.")
}

export default main
