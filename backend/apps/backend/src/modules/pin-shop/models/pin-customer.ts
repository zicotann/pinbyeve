import { model } from "@medusajs/framework/utils"

const PinCustomer = model.define("pin_customer", {
  id: model.id({ prefix: "pinc" }).primaryKey(),
  phone: model.text().unique(),
  name: model.text(),
  default_address: model.text(),
  postcode: model.text().nullable(),
  zone_id: model.text().nullable(),
  pickup_location_id: model.text().nullable(),
  recipient_name: model.text(),
  recipient_phone: model.text(),
})

export default PinCustomer
