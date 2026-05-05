/** Represents an authenticated user of the system. */
export type User = {
  id: string
  name: string
  email: string
  /** Bcrypt-hashed password. Never expose this field in API responses. */
  pwd: string
  createdAt: Date
}
