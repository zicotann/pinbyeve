import { MedusaError, MedusaService } from "@medusajs/framework/utils"
import PinCustomer from "./models/pin-customer"
import PinOrder from "./models/pin-order"
import type {
  EditablePinOrderStatus,
  PinCustomerInput,
  PinCustomerProfile,
  PinOrderInput,
  PinReceiptInput,
} from "./types"
import {
  isValidOrderReference,
  normalisePhone,
  referenceMatchesPhone,
} from "./utils"

type CustomerRecord = {
  phone: string
  name: string
  default_address: string
  postcode?: string | null
  zone_id?: string | null
  pickup_location_id?: string | null
  recipient_name: string
  recipient_phone: string
}

function toProfile(customer: CustomerRecord): PinCustomerProfile {
  return {
    name: customer.name,
    phone: customer.phone,
    addressLine: customer.default_address,
    postcode: customer.postcode ?? undefined,
    zoneId: customer.zone_id ?? undefined,
    pickupLocationId: customer.pickup_location_id ?? undefined,
    recipientName: customer.recipient_name,
    recipientPhone: customer.recipient_phone,
  }
}

function toOrderFields(input: PinOrderInput) {
  return {
    number: input.orderNumber,
    customer_phone: input.phone,
    name: input.name,
    recipient_name: input.recipientName,
    recipient_phone: input.recipientPhone,
    delivery_method: input.deliveryMethod,
    zone_id: input.zoneId ?? null,
    delivery_address: input.addressLine,
    pickup_location: input.pickupLocationId ?? null,
    postcode: input.postcode ?? null,
    order_date: input.date,
    time_slot: input.timeSlot ?? null,
    line_items: { items: input.lines },
    subtotal: input.subtotal,
    delivery_fee: input.deliveryFee === "at_cost" ? null : input.deliveryFee,
    total: input.total,
    payment_method: input.paymentMethod,
    notes: input.notes ?? null,
    whatsapp_message: input.whatsappMessage ?? null,
  }
}

class PinShopService extends MedusaService({ PinCustomer, PinOrder }) {
  async findCustomerByPhone(phone: string) {
    const normalised = normalisePhone(phone)
    if (!normalised) return null
    const [customer] = await this.listPinCustomers({ phone: normalised }, { take: 1 })
    return customer ?? null
  }

  async getCustomerProfile(phone: string): Promise<PinCustomerProfile | null> {
    const customer = await this.findCustomerByPhone(phone)
    return customer ? toProfile(customer as CustomerRecord) : null
  }

  async upsertCustomer(input: PinCustomerInput): Promise<PinCustomerProfile> {
    const phone = normalisePhone(input.phone)
    if (!phone) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "Enter a valid Malaysian mobile number."
      )
    }

    const existing = await this.findCustomerByPhone(phone)
    const fields = {
      phone,
      name: input.name,
      default_address: input.addressLine,
      postcode: input.postcode ?? null,
      zone_id: input.zoneId ?? null,
      pickup_location_id: input.pickupLocationId ?? null,
      recipient_name: input.recipientName,
      recipient_phone: input.recipientPhone,
    }

    const customer = existing
      ? await this.updatePinCustomers({ id: existing.id, ...fields })
      : await this.createPinCustomers(fields)

    return toProfile(customer as CustomerRecord)
  }

  async findOrderByNumber(number: string) {
    const [order] = await this.listPinOrders({ number }, { take: 1 })
    return order ?? null
  }

  async createOrder(input: PinOrderInput) {
    const phone = normalisePhone(input.phone)
    if (!phone) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "Enter a valid Malaysian mobile number."
      )
    }
    if (!isValidOrderReference(input.orderNumber) || !referenceMatchesPhone(input.orderNumber, phone)) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "The order reference does not match the customer phone."
      )
    }

    const subtotal = input.lines.reduce((sum, line) => sum + line.lineTotal, 0)
    if (Math.abs(subtotal - input.subtotal) > 0.001) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "The order subtotal does not match the line items."
      )
    }
    if (input.total !== null) {
      const expected = subtotal + (input.deliveryFee === "at_cost" ? 0 : input.deliveryFee)
      if (input.deliveryFee === "at_cost" || Math.abs(expected - input.total) > 0.001) {
        throw new MedusaError(
          MedusaError.Types.INVALID_DATA,
          "The order total does not match the delivery fee."
        )
      }
    }

    const normalisedInput = { ...input, phone }
    const existing = await this.findOrderByNumber(input.orderNumber)
    const customerInput = {
      phone,
      name: input.name,
      addressLine: input.addressLine,
      postcode: input.postcode,
      zoneId: input.zoneId,
      pickupLocationId: input.pickupLocationId,
      recipientName: input.recipientName,
      recipientPhone: input.recipientPhone,
    }

    if (existing) {
      if (existing.customer_phone !== phone) {
        throw new MedusaError(
          MedusaError.Types.CONFLICT,
          "That order reference is already in use."
        )
      }

      // Every order is also a customer snapshot, so a customer exists even if the
      // WhatsApp handoff is never clicked or the follow-up profile save is aborted.
      await this.upsertCustomer(customerInput)

      // A refresh before the receipt upload may resubmit the same reference.
      // Update only while the order is still awaiting payment; once a receipt
      // is attached the history record is final.
      if (existing.status === "submitted") {
        return this.updatePinOrders({
          id: existing.id,
          ...toOrderFields(normalisedInput),
        })
      }

      return existing
    }

    await this.upsertCustomer(customerInput)
    return this.createPinOrders({
      ...toOrderFields(normalisedInput),
      status:
        input.deliveryMethod === "grab_lalamove"
          ? "pending_delivery_quote"
          : "pending_payment",
    })
  }

  async attachReceipt(input: PinReceiptInput) {
    const existing = await this.findOrderByNumber(input.orderNumber)
    if (!existing) {
      throw new MedusaError(
        MedusaError.Types.NOT_FOUND,
        `Order ${input.orderNumber} was not found.`
      )
    }

    return this.updatePinOrders({
      id: existing.id,
      receipt_url: input.url,
      receipt_file_id: input.fileId,
      receipt_mime_type: input.mimeType,
    })
  }

  async updateOrderStatus(number: string, status: EditablePinOrderStatus) {
    const existing = await this.findOrderByNumber(number)
    if (!existing) {
      throw new MedusaError(
        MedusaError.Types.NOT_FOUND,
        `Order ${number} was not found.`
      )
    }

    return this.updatePinOrders({ id: existing.id, status })
  }

  async listOrderHistory(phone?: string, limit = 50) {
    return this.listPinOrders(
      phone ? { customer_phone: phone } : {},
      { take: limit, order: { created_at: "DESC" } }
    )
  }

  async listCustomers(limit = 100) {
    return this.listPinCustomers({}, { take: limit, order: { updated_at: "DESC" } })
  }
}

export default PinShopService
