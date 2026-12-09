export type DeliveryMethod = "personal_runner" | "grab_lalamove" | "self_pickup"

export type PinOrderStatus =
  | "pending_payment"
  | "pending_delivery_quote"
  | "paid"
  | "cancelled"
  // Legacy values kept so existing rows remain readable until they are updated.
  | "submitted"
  | "payment_submitted"
  | "completed"

export type EditablePinOrderStatus =
  | "pending_payment"
  | "pending_delivery_quote"
  | "paid"
  | "cancelled"

export interface PinCustomerInput {
  phone: string
  name: string
  addressLine: string
  postcode?: string
  zoneId?: string
  pickupLocationId?: string
  recipientName: string
  recipientPhone: string
}

export interface PinCustomerProfile {
  name: string
  phone: string
  addressLine: string
  postcode?: string
  zoneId?: string
  pickupLocationId?: string
  recipientName: string
  recipientPhone: string
}

export interface PinOrderLine {
  title: string
  detail?: string
  quantity: number
  unitPrice: number
  lineTotal: number
  flavours: string[]
  boxMessage?: string
  addOns: string[]
}

export interface PinOrderInput {
  orderNumber: string
  name: string
  phone: string
  phoneDisplay: string
  deliveryMethod: DeliveryMethod
  zoneId?: string
  pickupLocationId?: string
  addressLine: string
  postcode?: string
  recipientName: string
  recipientPhone: string
  date: string
  timeSlot?: string
  notes?: string
  lines: PinOrderLine[]
  subtotal: number
  deliveryFee: number | "at_cost"
  total: number | null
  paymentMethod: "bank_transfer" | "duitnow_qr" | "pending"
  whatsappMessage?: string
}

export interface PinReceiptInput {
  orderNumber: string
  url: string
  fileId: string
  mimeType: string
}
