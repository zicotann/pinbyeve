import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { PIN_SHOP_MODULE } from "../../../../modules/pin-shop"
import type PinShopService from "../../../../modules/pin-shop/service"
import type { PinCustomerInput } from "../../../../modules/pin-shop/types"
import { upsertPinCustomerWorkflow } from "../../../../workflows/pin/upsert-customer"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const phone = String(req.query.phone || "").trim()
  if (!phone) {
    return res.status(400).json({ error: "phone is required" })
  }

  const service = req.scope.resolve(PIN_SHOP_MODULE) as PinShopService
  const profile = await service.getCustomerProfile(phone)

  return res.json({
    found: Boolean(profile),
    profile: profile ?? undefined,
  })
}

export async function POST(
  req: MedusaRequest<PinCustomerInput>,
  res: MedusaResponse
) {
  const input = req.validatedBody
  const { result } = await upsertPinCustomerWorkflow(req.scope).run({
    input,
  })

  return res.json({ profile: result })
}
