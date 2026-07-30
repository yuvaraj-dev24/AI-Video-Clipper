import { IUserRepository, UserEntity } from '../repositories/interfaces';
import { NotFoundError, ConflictError, ValidationError } from '../errors';

export class UserService {
  constructor(private userRepository: IUserRepository) {}

  async getUserById(id: string): Promise<UserEntity> {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new NotFoundError(`User with ID ${id}`);
    }
    return user;
  }

  async getUserByEmail(email: string): Promise<UserEntity | null> {
    return this.userRepository.findByEmail(email);
  }

  async getAllUsers(): Promise<UserEntity[]> {
    return this.userRepository.findAll();
  }

  async createUser(data: { uid: string; email: string; displayName: string; role?: 'admin' | 'editor' | 'user' }): Promise<UserEntity> {
    const existing = await this.userRepository.findByEmail(data.email);
    if (existing) {
      throw new ConflictError(`User with email ${data.email} already exists.`);
    }

    return this.userRepository.create({
      uid: data.uid,
      email: data.email,
      displayName: data.displayName,
      role: data.role || 'user',
      emailVerified: false
    });
  }

  async updateUserRole(userId: string, newRole: 'admin' | 'editor' | 'user'): Promise<UserEntity> {
    const user = await this.getUserById(userId);
    const updated = await this.userRepository.update(userId, { role: newRole });
    if (!updated) {
      throw new NotFoundError(`User with ID ${userId}`);
    }
    return updated;
  }
}
