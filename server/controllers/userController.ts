import { Request, Response, NextFunction } from 'express';
import { UserService } from '../services/userService';
import { RequestValidator } from '../validators';

export class UserController {
  constructor(private userService: UserService) {}

  public getUsers = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const users = await this.userService.getAllUsers();
      res.json({ success: true, data: users });
    } catch (err) {
      next(err);
    }
  };

  public updateUserRole = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = RequestValidator.validateString(req.params.userId, 'userId');
      const role = RequestValidator.validateEnum(req.body.role, ['admin', 'editor', 'user'] as const, 'role');

      const updated = await this.userService.updateUserRole(userId, role);
      res.json({ success: true, data: updated, message: `User role updated to ${role}` });
    } catch (err) {
      next(err);
    }
  };
}
