import { Module } from "@medusajs/framework/utils"
import PinShopService from "./service"

export const PIN_SHOP_MODULE = "pinShop"

export default Module(PIN_SHOP_MODULE, {
  service: PinShopService,
})
