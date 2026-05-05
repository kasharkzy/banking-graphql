import type { User } from '../entities/user.entity'

export interface UserRepository {
  create(data: { name: string; email: string; pwd: string }): Promise<User>
  findByEmail(email: string): Promise<User | null>
  findById(id: string): Promise<User | null>
}
