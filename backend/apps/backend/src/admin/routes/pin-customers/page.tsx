import { defineRouteConfig } from "@medusajs/admin-sdk"
import { Container, Heading, Table, Text } from "@medusajs/ui"
import { useEffect, useState } from "react"

type PinCustomerRow = {
  id: string
  phone: string
  name: string
  default_address: string
  postcode: string | null
  zone_id: string | null
  pickup_location_id: string | null
  recipient_name: string
  recipient_phone: string
  updated_at: string
}

const PinCustomersPage = () => {
  const [customers, setCustomers] = useState<PinCustomerRow[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    fetch("/admin/pin/customers", { credentials: "include" })
      .then(async (response) => {
        if (!response.ok) throw new Error(`Request failed (${response.status})`)
        return (await response.json()) as { customers: PinCustomerRow[] }
      })
      .then((data) => {
        if (!cancelled) setCustomers(data.customers ?? [])
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Could not load customers.")
        }
      })

    return () => {
      cancelled = true
    }
  }, [])

  return (
    <Container className="divide-y p-0">
      <div className="px-6 py-4">
        <Heading>Pin customers</Heading>
        <Text size="small" className="text-ui-fg-subtle">
          Phone-keyed customers created by storefront orders. This is Pin&apos;s customer
          base; the standard Customers page lists Medusa accounts instead.
        </Text>
      </div>

      {error && (
        <div className="px-6 py-4">
          <Text className="text-ui-fg-error">{error}</Text>
        </div>
      )}

      <Table>
        <Table.Header>
          <Table.Row>
            <Table.HeaderCell>Phone</Table.HeaderCell>
            <Table.HeaderCell>Name</Table.HeaderCell>
            <Table.HeaderCell>Address</Table.HeaderCell>
            <Table.HeaderCell>Recipient</Table.HeaderCell>
            <Table.HeaderCell>Updated</Table.HeaderCell>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {customers.map((customer) => (
            <Table.Row key={customer.id}>
              <Table.Cell>
                <Text size="small" leading="compact" weight="plus">
                  {customer.phone}
                </Text>
              </Table.Cell>
              <Table.Cell>
                <Text size="small" leading="compact">
                  {customer.name}
                </Text>
              </Table.Cell>
              <Table.Cell>
                <Text size="small" leading="compact">
                  {customer.default_address}
                </Text>
                {customer.postcode && (
                  <Text size="small" leading="compact" className="text-ui-fg-subtle">
                    {customer.postcode}
                  </Text>
                )}
                {(customer.zone_id || customer.pickup_location_id) && (
                  <Text size="small" leading="compact" className="text-ui-fg-subtle">
                    {customer.zone_id ?? customer.pickup_location_id}
                  </Text>
                )}
              </Table.Cell>
              <Table.Cell>
                <Text size="small" leading="compact">
                  {customer.recipient_name}
                </Text>
                <Text size="small" leading="compact" className="text-ui-fg-subtle">
                  {customer.recipient_phone}
                </Text>
              </Table.Cell>
              <Table.Cell>
                <Text size="small" leading="compact">
                  {new Date(customer.updated_at).toLocaleString()}
                </Text>
              </Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>

      {!error && customers.length === 0 && (
        <div className="px-6 py-8">
          <Text className="text-ui-fg-subtle">No Pin customers yet.</Text>
        </div>
      )}
    </Container>
  )
}

export const config = defineRouteConfig({
  label: "Pin customers",
})

export default PinCustomersPage
