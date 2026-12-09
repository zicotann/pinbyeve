import type { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { PIN_SHOP_MODULE } from "../modules/pin-shop"
import type PinShopService from "../modules/pin-shop/service"

export default async function backfillPinCustomers({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const service = container.resolve(PIN_SHOP_MODULE) as PinShopService
  const orders = await service.listOrderHistory(undefined, 500)

  let created = 0
  for (const order of orders) {
    try {
      await service.upsertCustomer({
        phone: order.customer_phone,
        name: order.name,
        addressLine: order.delivery_address,
        postcode: order.postcode ?? undefined,
        zoneId: order.zone_id ?? undefined,
        pickupLocationId: order.pickup_location ?? undefined,
        recipientName: order.recipient_name,
        recipientPhone: order.recipient_phone,
      })
      created += 1
    } catch (error) {
      logger.warn(
        `Could not backfill customer for order ${order.number}: ${
          error instanceof Error ? error.message : String(error)
        }`
      )
    }
  }

  logger.info(`Backfilled ${created}/${orders.length} Pin customer record(s).`)
}
