import type { ExecArgs } from "@medusajs/framework/types"
import {
  ContainerRegistrationKeys,
  MedusaError,
  ProductStatus,
} from "@medusajs/framework/utils"
import {
  createProductCategoriesWorkflow,
  createProductOptionsWorkflow,
  createProductsWorkflow,
} from "@medusajs/medusa/core-flows"

const CHOUX_FLAVOURS = [
  "Vanilla",
  "Earl Grey",
  "Mango Passion",
  "Matcha",
  "Strawberry Cheesecake",
  "Chocolate Hazelnut",
]

const SIZE_VALUES = ['6"', '8"', '10"', '12"']
const SIZE_OPTION_TITLE = "Pin size"
const PORTION_OPTION_TITLE = "Pin portion"
const PORTION_VALUE = "One size"

const CATEGORY_NAMES = ["Choux", "Cakes", "Roulade", "Loaf + Tart", "Custom Cakes"]

type ProductSeed = {
  id: string
  title: string
  subtitle: string
  description: string
  category: string
  price: number
  sizes?: { label: string; price: number }[]
  image: string
  flavours?: string[]
  maxFlavours?: number
  pieces?: number
  chouxSize?: "mini" | "regular"
  note?: string
}

const PRODUCTS: ProductSeed[] = [
  {
    id: "choux-mini-tower",
    title: "Mini Choux Tower",
    subtitle: "33 pieces",
    description:
      "A tower of 33 mini choux, each piped with your choice of up to 3 flavours from our signature list.",
    category: "Choux",
    price: 150,
    image:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6d/Cakes%21_%286743904425%29.jpg/1280px-Cakes%21_%286743904425%29.jpg",
    flavours: CHOUX_FLAVOURS,
    maxFlavours: 3,
    pieces: 33,
    chouxSize: "mini",
    note: "Custom design choux tower available",
  },
  {
    id: "choux-regular-tower",
    title: "Regular Choux Tower",
    subtitle: "11 pieces",
    description:
      "Eleven full-size choux stacked into a tower, filled with your choice of up to 3 flavours.",
    category: "Choux",
    price: 135,
    image:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/88/Croquembouche_mountain.jpg/1280px-Croquembouche_mountain.jpg",
    flavours: CHOUX_FLAVOURS,
    maxFlavours: 3,
    pieces: 11,
    chouxSize: "regular",
    note: "Custom design choux tower available",
  },
  {
    id: "choux-tasting-box",
    title: "Choux Tasting Box",
    subtitle: "6 pieces",
    description:
      "One of each of our 6 signature flavours, boxed together. The way to meet the whole range at once.",
    category: "Choux",
    price: 50,
    image:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/da/Eclair_au_cafe_make_hk.jpg/1280px-Eclair_au_cafe_make_hk.jpg",
    flavours: CHOUX_FLAVOURS,
    maxFlavours: 6,
    pieces: 6,
    chouxSize: "mini",
  },
  {
    id: "choux-mini-box",
    title: "Mini Choux Box",
    subtitle: "12 pieces",
    description:
      "Twelve mini choux in a maximum of 3 flavours — the everyday box, sized for sharing.",
    category: "Choux",
    price: 42,
    image:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/db/Pistachio_eclair_-_Milfey_Patisserie_2026-05-02.jpg/1280px-Pistachio_eclair_-_Milfey_Patisserie_2026-05-02.jpg",
    flavours: CHOUX_FLAVOURS,
    maxFlavours: 3,
    pieces: 12,
    chouxSize: "mini",
  },
  {
    id: "cake-lemon-yoghurt-raspberry",
    title: "Lemon Yoghurt Raspberry Cake with Pistachio Buttercream",
    subtitle: 'Whole cake · 6" / 8"',
    description:
      "A moist and tangy lemon raspberry yogurt cake layered with homemade pistachio paste swirled into a silky buttercream.",
    category: "Cakes",
    price: 120,
    sizes: [
      { label: '6"', price: 120 },
      { label: '8"', price: 170 },
    ],
    image:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/ff/Chocolate_strawberry_cake.jpg/1280px-Chocolate_strawberry_cake.jpg",
  },
  {
    id: "cake-dark-belgium-chocolate",
    title:
      "Dark Belgium Chocolate Cake with Hazelnut Buttercream & Dark Chocolate Ganache",
    subtitle: 'Whole cake · 6" / 8"',
    description:
      "A moist chocolate cake fully frosted with an indulgent Belgium dark chocolate ganache oozing with a nutty hazelnut buttercream center.",
    category: "Cakes",
    price: 130,
    sizes: [
      { label: '6"', price: 130 },
      { label: '8"', price: 180 },
    ],
    image:
      "https://upload.wikimedia.org/wikipedia/commons/4/47/Strawberry_Chocolate_Cake.webp",
  },
  {
    id: "cake-vanilla-lemon-passionfruit",
    title: "Vanilla Cake with Lemon Buttercream & Passionfruit Curd",
    subtitle: 'Whole cake · 6" / 8"',
    description:
      "Vanilla cake with layers of tangy passionfruit curd and lemon infused buttercream.",
    category: "Cakes",
    price: 100,
    sizes: [
      { label: '6"', price: 100 },
      { label: '8"', price: 150 },
    ],
    image:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/ff/Chocolate_strawberry_cake.jpg/1280px-Chocolate_strawberry_cake.jpg",
  },
  {
    id: "cake-carrot-cream-cheese",
    title: "Carrot Cake with Cream Cheese",
    subtitle: 'Whole cake · 6" / 8"',
    description:
      "Moist carrot cake layered with delectable cream cheese frosting, packed with walnuts and pineapples infused with our special blend of cinnamon, nutmeg & allspice.",
    category: "Cakes",
    price: 100,
    sizes: [
      { label: '6"', price: 100 },
      { label: '8"', price: 125 },
    ],
    image:
      "https://upload.wikimedia.org/wikipedia/commons/4/47/Strawberry_Chocolate_Cake.webp",
  },
  {
    id: "roulade-mango-passionfruit-chocolate",
    title: "Mango Passionfruit Chocolate Roulade",
    subtitle: '6" / 12"',
    description: "Chocolate roulade rolled with mango and passionfruit.",
    category: "Roulade",
    price: 65,
    sizes: [
      { label: '6"', price: 65 },
      { label: '12"', price: 105 },
    ],
    image:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4c/Classic_roll_cake_-_Ikigai_Coffee_2024-09-21.jpg/1280px-Classic_roll_cake_-_Ikigai_Coffee_2024-09-21.jpg",
  },
  {
    id: "roulade-strawberry-chocolate",
    title: "Strawberry Chocolate Roulade",
    subtitle: '6" / 12"',
    description: "Chocolate roulade rolled with strawberries.",
    category: "Roulade",
    price: 75,
    sizes: [
      { label: '6"', price: 75 },
      { label: '12"', price: 120 },
    ],
    image:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e5/Swiss_roll_004.jpg/1280px-Swiss_roll_004.jpg",
  },
  {
    id: "roulade-niko-neko-matcha-mango",
    title: "Niko Neko Matcha Mango Roulade",
    subtitle: '6" / 12"',
    description: "Matcha roulade rolled with mango.",
    category: "Roulade",
    price: 85,
    sizes: [
      { label: '6"', price: 85 },
      { label: '12"', price: 135 },
    ],
    image:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d7/Fresh_strawberry_roll_cake_-_Ikigai_Coffee_2024-03-31.jpg/1280px-Fresh_strawberry_roll_cake_-_Ikigai_Coffee_2024-03-31.jpg",
  },
  {
    id: "roulade-niko-neko-matcha-strawberry",
    title: "Niko Neko Matcha Strawberry Roulade",
    subtitle: '6" / 12"',
    description: "Matcha roulade rolled with strawberries.",
    category: "Roulade",
    price: 95,
    sizes: [
      { label: '6"', price: 95 },
      { label: '12"', price: 150 },
    ],
    image:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/92/Swiss_roll_and_coffee_at_Ikigai_Coffee_2023-07-16.jpg/1280px-Swiss_roll_and_coffee_at_Ikigai_Coffee_2023-07-16.jpg",
  },
  {
    id: "roulade-tiramisu-toffee-banana",
    title: "Tiramisu Toffee Banana Roulade",
    subtitle: '6" / 12"',
    description: "Tiramisu roulade with toffee and banana.",
    category: "Roulade",
    price: 80,
    sizes: [
      { label: '6"', price: 80 },
      { label: '12"', price: 130 },
    ],
    image:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f6/Pandan_swiss_roll.jpg/1280px-Pandan_swiss_roll.jpg",
  },
  {
    id: "roulade-tiramisu-dark-choco-crumble",
    title: "Tiramisu Dark Choco Crumble Roulade",
    subtitle: '6" / 12"',
    description: "Tiramisu roulade with dark chocolate crumble.",
    category: "Roulade",
    price: 80,
    sizes: [
      { label: '6"', price: 80 },
      { label: '12"', price: 130 },
    ],
    image:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4c/Classic_roll_cake_-_Ikigai_Coffee_2024-09-21.jpg/1280px-Classic_roll_cake_-_Ikigai_Coffee_2024-09-21.jpg",
  },
  {
    id: "loaf-dark-chocolate-banana-walnut",
    title: 'Dark Chocolate Banana Walnut Loaf (6")',
    subtitle: "6 inch loaf",
    description:
      "Moist, fragrant banana cake made with only real bananas, brown sugar, walnuts and dark chocolate callets, with a crunchy caramelized walnut crust on the top.",
    category: "Loaf + Tart",
    price: 75,
    image:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ec/Banana_Bread%2C_Disney%E2%80%99s_Riviera_Resort.jpg/1280px-Banana_Bread%2C_Disney%E2%80%99s_Riviera_Resort.jpg",
  },
  {
    id: "tart-baked-dark-chocolate-mousse",
    title: 'Baked Dark Chocolate Mousse Tart (10")',
    subtitle: "10 inch tart",
    description: "With a hazelnut crust and toffee banana.",
    category: "Loaf + Tart",
    price: 150,
    image:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1a/Fruit_Tart_%2814863357020%29.jpg/1280px-Fruit_Tart_%2814863357020%29.jpg",
  },
  {
    id: "custom-cake",
    title: "Custom Cake Commission",
    subtitle: "Design to your reference",
    description:
      "Got a cake idea in mind? Select your flavours from our whole cake menu and submit a design reference to get started. Price will vary depending on size and cake design.",
    category: "Custom Cakes",
    price: 0,
    image:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9b/A_birthday_cake_2.jpg/1280px-A_birthday_cake_2.jpg",
    flavours: [
      "Lemon Yoghurt Raspberry",
      "Dark Belgium Chocolate",
      "Vanilla Lemon Passionfruit",
      "Carrot Cake",
    ],
    maxFlavours: 1,
  },
]

export default async function seedPinProducts({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)

  const { data: salesChannels } = await query.graph({
    entity: "sales_channel",
    fields: ["id", "name"],
  })
  const { data: shippingProfiles } = await query.graph({
    entity: "shipping_profile",
    fields: ["id"],
  })
  const { data: stores } = await query.graph({
    entity: "store",
    fields: ["id", "supported_currencies.currency_code"],
  })

  const salesChannel = salesChannels[0]
  const shippingProfile = shippingProfiles[0]
  const currencyCodes: string[] = (stores[0]?.supported_currencies ?? [])
    .map((currency) => currency?.currency_code)
    .filter((code): code is string => Boolean(code))

  if (!salesChannel || !shippingProfile) {
    throw new MedusaError(
      MedusaError.Types.NOT_FOUND,
      "No sales channel or shipping profile found. Run the initial data seed first."
    )
  }
  if (!currencyCodes.includes("myr")) {
    throw new MedusaError(
      MedusaError.Types.NOT_FOUND,
      "The store does not support MYR. Run the Malaysia initial data seed first."
    )
  }

  const { data: existingCategories } = await query.graph({
    entity: "product_category",
    fields: ["id", "name"],
  })
  const missingCategories = CATEGORY_NAMES.filter(
    (name) => !existingCategories.some((category) => category.name === name)
  )

  if (missingCategories.length) {
    await createProductCategoriesWorkflow(container).run({
      input: {
        product_categories: missingCategories.map((name) => ({
          name,
          is_active: true,
        })),
      },
    })
  }

  const { data: categories } = await query.graph({
    entity: "product_category",
    fields: ["id", "name"],
  })
  const categoryByName = new Map(
    categories.map((category) => [category.name, category.id])
  )

  const { data: existingOptions } = await query.graph({
    entity: "product_option",
    fields: ["id", "title", "values.value"],
    filters: { is_exclusive: false },
  })
  const requiredOptions = [
    { title: SIZE_OPTION_TITLE, values: SIZE_VALUES },
    { title: PORTION_OPTION_TITLE, values: [PORTION_VALUE] },
  ]
  const missingOptions = requiredOptions.filter(
    (option) => !existingOptions.some((existing) => existing.title === option.title)
  )

  if (missingOptions.length) {
    await createProductOptionsWorkflow(container).run({
      input: { product_options: missingOptions },
    })
  }

  const { data: options } = await query.graph({
    entity: "product_option",
    fields: ["id", "title"],
    filters: { is_exclusive: false },
  })
  const sizeOption = options.find((option) => option.title === SIZE_OPTION_TITLE)
  const portionOption = options.find(
    (option) => option.title === PORTION_OPTION_TITLE
  )

  if (!sizeOption || !portionOption) {
    throw new MedusaError(
      MedusaError.Types.NOT_FOUND,
      "Could not create or find the Pin size/portion options."
    )
  }

  const { data: existingProducts } = await query.graph({
    entity: "product",
    fields: ["handle"],
  })
  const takenHandles = new Set(
    existingProducts.map((product) => product.handle).filter(Boolean)
  )

  const products = PRODUCTS.filter((product) => !takenHandles.has(product.id)).map(
    (product) => {
      const categoryId = categoryByName.get(product.category)
      if (!categoryId) {
        throw new MedusaError(
          MedusaError.Types.NOT_FOUND,
          `Category ${product.category} was not found.`
        )
      }

      const variants = product.sizes
        ? product.sizes.map((size) => ({
            title: size.label,
            sku: `${product.id}-${size.label.replace(/[^a-zA-Z0-9]+/g, "")}`,
            options: { [SIZE_OPTION_TITLE]: size.label },
            prices: [{ amount: size.price, currency_code: "myr" }],
          }))
        : [
            {
              title: "Default",
              sku: product.id.toUpperCase(),
              options: { [PORTION_OPTION_TITLE]: PORTION_VALUE },
              prices: [{ amount: product.price, currency_code: "myr" }],
            },
          ]

      return {
        title: product.title,
        handle: product.id,
        subtitle: product.subtitle,
        description: product.description,
        status: ProductStatus.PUBLISHED,
        thumbnail: product.image,
        images: [{ url: product.image }],
        weight: 500,
        shipping_profile_id: shippingProfile.id,
        category_ids: [categoryId],
        sales_channels: [{ id: salesChannel.id }],
        options: product.sizes ? [{ id: sizeOption.id }] : [{ id: portionOption.id }],
        variants,
        metadata: {
          pin_id: product.id,
          flavours: product.flavours ?? [],
          max_flavours: product.maxFlavours ?? null,
          pieces: product.pieces ?? null,
          choux_size: product.chouxSize ?? null,
          note: product.note ?? null,
        },
      }
    }
  )

  if (!products.length) {
    logger.info("Every Pin product already exists. Nothing to do.")
    return
  }

  const batchSize = 5
  for (let start = 0; start < products.length; start += batchSize) {
    await createProductsWorkflow(container).run({
      input: { products: products.slice(start, start + batchSize) },
    })
    logger.info(
      `Created ${Math.min(start + batchSize, products.length)}/${products.length} Pin products`
    )
  }

  logger.info("Finished seeding Pin products.")
}
