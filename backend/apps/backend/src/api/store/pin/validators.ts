import { z } from "@medusajs/framework/zod"

export const customerSchema = z.object({
  name: z.string().min(1),
  phone: z.string().min(8),
  addressLine: z.string().min(1),
  postcode: z.string().optional(),
  zoneId: z.string().optional(),
  pickupLocationId: z.string().optional(),
  recipientName: z.string().min(1),
  recipientPhone: z.string().min(8),
})

const orderLineSchema = z.object({
  title: z.string(),
  detail: z.string().optional(),
  quantity: z.number().int().positive(),
  unitPrice: z.number().nonnegative(),
  lineTotal: z.number().nonnegative(),
  flavours: z.array(z.string()),
  boxMessage: z.string().optional(),
  addOns: z.array(z.string()),
})

export const orderSchema = z.object({
  orderNumber: z.string(),
  name: z.string().min(1),
  phone: z.string().min(8),
  phoneDisplay: z.string(),
  deliveryMethod: z.enum(["personal_runner", "grab_lalamove", "self_pickup"]),
  zoneId: z.string().optional(),
  pickupLocationId: z.string().optional(),
  addressLine: z.string().min(1),
  postcode: z.string().optional(),
  recipientName: z.string().min(1),
  recipientPhone: z.string().min(8),
  date: z.string().min(1),
  timeSlot: z.string().optional(),
  notes: z.string().optional(),
  lines: z.array(orderLineSchema),
  subtotal: z.number().nonnegative(),
  deliveryFee: z.union([z.number().nonnegative(), z.literal("at_cost")]),
  total: z.number().nonnegative().nullable(),
  paymentMethod: z.enum(["bank_transfer", "duitnow_qr", "pending"]),
  receiptUrl: z.string().optional(),
  whatsappMessage: z.string().optional(),
  createdAt: z.string().optional(),
})
