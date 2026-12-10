import type { Db } from '../mocks/staffDb'

// Finds the customer record that belongs to a signed-in email address.
export const customerByEmail = (d: Db, email: string) => {
  const e = email.trim().toLowerCase()
  return e ? d.customers.find((c) => c.email.toLowerCase() === e) : undefined
}
