export function normalisePhone(raw: string): string {
  let digits = (raw || "").replace(/\D/g, "")
  if (!digits) return ""
  if (digits.startsWith("00")) digits = digits.slice(2)
  if (digits.startsWith("60")) digits = digits.slice(2)
  else if (digits.startsWith("0")) digits = digits.slice(1)
  return /^1\d{7,9}$/.test(digits) ? `60${digits}` : ""
}

export function isValidOrderReference(reference: string): boolean {
  return /^\d{4}-\d{4}-[A-Z0-9]{3}$/.test(reference)
}

export function referenceMatchesPhone(reference: string, phone: string): boolean {
  if (!isValidOrderReference(reference)) return false
  const normalised = normalisePhone(phone)
  return normalised.length > 0 && reference.slice(5, 9) === normalised.slice(-4)
}
