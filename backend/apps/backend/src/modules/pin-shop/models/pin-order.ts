import { model } from "@medusajs/framework/utils"

const PinOrder = model.define("pin_order", {
  id: model.id({ prefix: "pino" }).primaryKey(),
  number: model.text().unique(),
  status: model
    .enum([
      "pending_payment",
      "pending_delivery_quote",
      "paid",
      "cancelled",
      "submitted",
      "payment_submitted",
      "completed",
    ])
    .default("pending_payment"),
  customer_phone: model.text(),
  name: model.text(),
  recipient_name: model.text(),
  recipient_phone: model.text(),
  delivery_method: model.text(),
  zone_id: model.text().nullable(),
  delivery_address: model.text(),
  pickup_location: model.text().nullable(),
  postcode: model.text().nullable(),
  order_date: model.text(),
  time_slot: model.text().nullable(),
  line_items: model.json(),
  subtotal: model.number(),
  delivery_fee: model.number().nullable(),
  total: model.number().nullable(),
  payment_method: model.text(),
  receipt_url: model.text().nullable(),
  receipt_file_id: model.text().nullable(),
  receipt_mime_type: model.text().nullable(),
  notes: model.text().nullable(),
  whatsapp_message: model.text().nullable(),
})

export default PinOrder
