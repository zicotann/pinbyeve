import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { PIN_SHOP_MODULE } from "../../../../modules/pin-shop"
import type PinShopService from "../../../../modules/pin-shop/service"
import type { PinOrderInput } from "../../../../modules/pin-shop/types"
import { createPinOrderWorkflow } from "../../../../workflows/pin/create-order"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const phone = req.query.phone ? String(req.query.phone) : undefined
  const requestedLimit = Number(req.query.limit)
  const limit = Number.isFinite(requestedLimit)
    ? Math.min(Math.max(requestedLimit, 1), 100)
    : 50

  const service = req.scope.resolve(PIN_SHOP_MODULE) as PinShopService
  const orders = await service.listOrderHistory(phone, limit)

  return res.json({ orders })
}

export async function POST(
  req: MedusaRequest<PinOrderInput>,
  res: MedusaResponse
) {
  const input = req.validatedBody
  const { result } = await createPinOrderWorkflow(req.scope).run({
    input,
  })

  return res.json({ orderNumber: result.number })
}
