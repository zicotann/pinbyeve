import { defineRouteConfig } from "@medusajs/admin-sdk"
import { Container, Heading, Table, Text } from "@medusajs/ui"
import { useEffect, useState } from "react"

type PinOrderRow = {
  id: string
  number: string
  status: string
  customer_phone: string
  name: string
  order_date: string
  total: number | null
  delivery_method: string
  receipt_url: string | null
  whatsapp_message: string | null
}

function formatMoney(value: number | null): string {
  return value === null ? "At cost" : `RM ${value}`
}

const STATUS_OPTIONS = [
  { value: "paid", label: "Paid" },
  { value: "pending_delivery_quote", label: "Pending Delivery Quote" },
  { value: "pending_payment", label: "Pending Payment" },
  { value: "cancelled", label: "Cancelled" },
] as const

function editableStatus(status: string): string {
  if (status === "payment_submitted" || status === "submitted") return "pending_payment"
  if (status === "completed") return "paid"
  return status
}

const PinOrdersPage = () => {
  const [orders, setOrders] = useState<PinOrderRow[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    fetch("/admin/pin/orders", { credentials: "include" })
      .then(async (response) => {
        if (!response.ok) throw new Error(`Request failed (${response.status})`)
        return (await response.json()) as { orders: PinOrderRow[] }
      })
      .then((data) => {
        if (!cancelled) setOrders(data.orders ?? [])
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Could not load orders.")
        }
      })

    return () => {
      cancelled = true
    }
  }, [])

  const updateStatus = async (order: PinOrderRow, status: string) => {
    const previous = order.status
    setError(null)
    setOrders((current) =>
      current.map((row) => (row.number === order.number ? { ...row, status } : row))
    )

    try {
      const response = await fetch(
        `/admin/pin/orders/${encodeURIComponent(order.number)}`,
        {
          method: "PATCH",
          credentials: "include",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ status }),
        }
      )
      if (!response.ok) throw new Error(`Update failed (${response.status})`)
    } catch (err) {
      setOrders((current) =>
        current.map((row) =>
          row.number === order.number ? { ...row, status: previous } : row
        )
      )
      setError(err instanceof Error ? err.message : "Could not update the status.")
    }
  }

  return (
    <Container className="divide-y p-0">
      <div className="flex items-center justify-between px-6 py-4">
        <div>
          <Heading>Pin orders</Heading>
          <Text size="small" className="text-ui-fg-subtle">
            Orders submitted through the storefront. Receipts and WhatsApp messages are
            kept for the manual confirmation workflow.
          </Text>
        </div>
      </div>

      {error && (
        <div className="px-6 py-4">
          <Text className="text-ui-fg-error">{error}</Text>
        </div>
      )}

      <Table>
        <Table.Header>
          <Table.Row>
            <Table.HeaderCell>Reference</Table.HeaderCell>
            <Table.HeaderCell>Customer</Table.HeaderCell>
            <Table.HeaderCell>Date</Table.HeaderCell>
            <Table.HeaderCell>Total</Table.HeaderCell>
            <Table.HeaderCell>Status</Table.HeaderCell>
            <Table.HeaderCell>Receipt</Table.HeaderCell>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {orders.map((order) => (
            <Table.Row key={order.id}>
              <Table.Cell>
                <Text size="small" leading="compact" weight="plus">
                  {order.number}
                </Text>
                {order.whatsapp_message && (
                  <details className="mt-1">
                    <summary className="cursor-pointer text-ui-fg-subtle text-xs">
                      WhatsApp message
                    </summary>
                    <pre className="mt-2 max-w-md whitespace-pre-wrap text-xs">
                      {order.whatsapp_message}
                    </pre>
                  </details>
                )}
              </Table.Cell>
              <Table.Cell>
                <Text size="small" leading="compact">
                  {order.name}
                </Text>
                <Text size="small" leading="compact" className="text-ui-fg-subtle">
                  {order.customer_phone}
                </Text>
              </Table.Cell>
              <Table.Cell>
                <Text size="small" leading="compact">
                  {order.order_date}
                </Text>
                <Text size="small" leading="compact" className="text-ui-fg-subtle">
                  {order.delivery_method}
                </Text>
              </Table.Cell>
              <Table.Cell>
                <Text size="small" leading="compact">
                  {formatMoney(order.total)}
                </Text>
              </Table.Cell>
              <Table.Cell>
                <select
                  aria-label={`Status for ${order.number}`}
                  value={editableStatus(order.status)}
                  onChange={(event) => void updateStatus(order, event.target.value)}
                  className="h-8 rounded-md border border-ui-border-base bg-ui-bg-base px-2 text-sm text-ui-fg-base"
                >
                  {STATUS_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </Table.Cell>
              <Table.Cell>
                {order.receipt_url ? (
                  <a
                    href={order.receipt_url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-ui-fg-interactive text-sm hover:underline"
                  >
                    View
                  </a>
                ) : (
                  <Text size="small" className="text-ui-fg-subtle">
                    None
                  </Text>
                )}
              </Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>

      {!error && orders.length === 0 && (
        <div className="px-6 py-8">
          <Text className="text-ui-fg-subtle">No Pin orders yet.</Text>
        </div>
      )}
    </Container>
  )
}

export const config = defineRouteConfig({
  label: "Pin orders",
})

export default PinOrdersPage
