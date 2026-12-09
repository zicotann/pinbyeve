import type { ExecArgs } from "@medusajs/framework/types"
import {
  ContainerRegistrationKeys,
  MedusaError,
} from "@medusajs/framework/utils"
import {
  createRegionsWorkflow,
  deleteProductsWorkflow,
  updateStoresWorkflow,
} from "@medusajs/medusa/core-flows"

const DEMO_HANDLES = ["t-shirt", "sweatshirt", "sweatpants", "shorts"]

export default async function pinSetup({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)

  const { data: stores } = await query.graph({
    entity: "store",
    fields: ["id", "supported_currencies.currency_code"],
  })
  const store = stores[0]
  if (!store) {
    throw new MedusaError(MedusaError.Types.NOT_FOUND, "No store found.")
  }

  await updateStoresWorkflow(container).run({
    input: {
      selector: { id: store.id },
      update: {
        supported_currencies: [{ currency_code: "myr", is_default: true }],
      },
    },
  })
  logger.info("Store currency set to MYR.")

  const { data: regions } = await query.graph({
    entity: "region",
    fields: ["id", "name", "countries.iso_2"],
  })
  const hasMalaysia = regions.some((region) =>
    (region.countries ?? []).some((country) => country?.iso_2 === "my")
  )

  if (!hasMalaysia) {
    await createRegionsWorkflow(container).run({
      input: {
        regions: [
          {
            name: "Malaysia",
            currency_code: "myr",
            countries: ["my"],
            payment_providers: ["pp_system_default"],
          },
        ],
      },
    })
    logger.info("Created Malaysia/MYR region.")
  } else {
    logger.info("Malaysia region already exists.")
  }

  const { data: products } = await query.graph({
    entity: "product",
    fields: ["id", "handle"],
  })
  const demoIds = products
    .filter((product) => DEMO_HANDLES.includes(product.handle as string))
    .map((product) => product.id as string)

  if (demoIds.length) {
    await deleteProductsWorkflow(container).run({ input: { ids: demoIds } })
    logger.info(`Deleted ${demoIds.length} demo clothing product(s).`)
  } else {
    logger.info("No demo clothing products to delete.")
  }
}
