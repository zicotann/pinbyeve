import {
  createStep,
  createWorkflow,
  StepResponse,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import { PIN_SHOP_MODULE } from "../../modules/pin-shop"
import type PinShopService from "../../modules/pin-shop/service"
import type { PinReceiptInput } from "../../modules/pin-shop/types"

const attachReceiptStep = createStep(
  "attach-receipt",
  async (input: PinReceiptInput, { container }) => {
    const service = container.resolve(PIN_SHOP_MODULE) as PinShopService
    const order = await service.attachReceipt(input)
    return new StepResponse(order)
  }
)

export const attachPinReceiptWorkflow = createWorkflow(
  "attach-pin-receipt",
  (input: PinReceiptInput) => {
    const order = attachReceiptStep(input)
    return new WorkflowResponse(order)
  }
)
