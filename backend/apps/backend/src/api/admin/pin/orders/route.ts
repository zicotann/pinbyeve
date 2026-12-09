import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { PIN_SHOP_MODULE } from "../../../../modules/pin-shop"
import type PinShopService from "../../../../modules/pin-shop/service"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const requestedLimit = Number(req.query.limit)
  const limit = Number.isFinite(requestedLimit)
    ? Math.min(Math.max(requestedLimit, 1), 200)
    : 100

  const service = req.scope.resolve(PIN_SHOP_MODULE) as PinShopService
  const orders = await service.listOrderHistory(undefined, limit)

  return res.json({ orders })
}
