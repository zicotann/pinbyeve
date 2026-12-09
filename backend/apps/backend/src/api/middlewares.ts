import {
  configureStoreSearch,
  defineMiddlewares,
  validateAndTransformBody,
} from "@medusajs/framework/http"
import multer from "multer"
import { customerSchema, orderSchema } from "./store/pin/validators"

const receiptUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024 },
})

// The product index declares filterable `status` and `sales_channel_ids`, so
// the route narrows it to published products in the key's sales channels.
export default defineMiddlewares({
  routes: [
    {
      method: ["POST"],
      matcher: "/store/search",
      middlewares: [
        configureStoreSearch({
          allowed_indexes: {
            product: true,
          },
        }),
      ],
    },
    {
      method: ["POST"],
      matcher: "/store/pin/customers",
      middlewares: [validateAndTransformBody(customerSchema)],
    },
    {
      method: ["POST"],
      matcher: "/store/pin/orders",
      middlewares: [validateAndTransformBody(orderSchema)],
    },
    {
      method: ["POST"],
      matcher: "/store/pin/orders/:number/payment-proof",
      middlewares: [receiptUpload.single("file")],
    },
  ],
})
