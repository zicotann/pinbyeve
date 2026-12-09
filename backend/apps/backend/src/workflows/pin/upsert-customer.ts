import {
  createStep,
  createWorkflow,
  StepResponse,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import { PIN_SHOP_MODULE } from "../../modules/pin-shop"
import type PinShopService from "../../modules/pin-shop/service"
import type { PinCustomerInput } from "../../modules/pin-shop/types"

const upsertCustomerStep = createStep(
  "upsert-customer",
  async (input: PinCustomerInput, { container }) => {
    const service = container.resolve(PIN_SHOP_MODULE) as PinShopService
    const profile = await service.upsertCustomer(input)
    return new StepResponse(profile)
  }
)

export const upsertPinCustomerWorkflow = createWorkflow(
  "upsert-pin-customer",
  (input: PinCustomerInput) => {
    const profile = upsertCustomerStep(input)
    return new WorkflowResponse(profile)
  }
)
