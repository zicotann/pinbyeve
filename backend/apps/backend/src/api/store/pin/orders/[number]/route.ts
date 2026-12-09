import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { PIN_SHOP_MODULE } from "../../../../../modules/pin-shop"
import type PinShopService from "../../../../../modules/pin-shop/service"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const number = String(req.params.number || "").trim()
  const service = req.scope.resolve(PIN_SHOP_MODULE) as PinShopService
  const order = await service.findOrderByNumber(number)

  if (!order) {
    return res.status(404).json({ error: "Order not found." })
  }

  return res.json({ order })
}
