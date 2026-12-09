import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { PIN_SHOP_MODULE } from "../../../../../modules/pin-shop"
import type PinShopService from "../../../../../modules/pin-shop/service"
import type { EditablePinOrderStatus } from "../../../../../modules/pin-shop/types"

const EDITABLE_STATUSES: EditablePinOrderStatus[] = [
  "paid",
  "pending_delivery_quote",
  "pending_payment",
  "cancelled",
]

export async function PATCH(
  req: MedusaRequest<{ status?: string }>,
  res: MedusaResponse
) {
  const number = String(req.params.number || "").trim()
  const status = req.body?.status as EditablePinOrderStatus | undefined

  if (!status || !EDITABLE_STATUSES.includes(status)) {
    return res.status(400).json({
      error: `status must be one of: ${EDITABLE_STATUSES.join(", ")}`,
    })
  }

  const service = req.scope.resolve(PIN_SHOP_MODULE) as PinShopService
  const order = await service.updateOrderStatus(number, status)

  return res.json({ order })
}
