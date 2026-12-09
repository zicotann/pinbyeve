import {
  createStep,
  createWorkflow,
  StepResponse,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import { PIN_SHOP_MODULE } from "../../modules/pin-shop"
import type PinShopService from "../../modules/pin-shop/service"
import type { PinOrderInput } from "../../modules/pin-shop/types"

const createOrderStep = createStep(
  "create-order",
  async (input: PinOrderInput, { container }) => {
    const service = container.resolve(PIN_SHOP_MODULE) as PinShopService
    const order = await service.createOrder(input)
    return new StepResponse(order)
  }
)

export const createPinOrderWorkflow = createWorkflow(
  "create-pin-order",
  (input: PinOrderInput) => {
    const order = createOrderStep(input)
    return new WorkflowResponse(order)
  }
)
