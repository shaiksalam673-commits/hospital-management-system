import { UserRepository } from '../repositories/UserRepository';
import { AuditLogRepository } from '../repositories/AuditLogRepository';
import {
  comparePassword,
  generateAccessToken,
  generateRefreshToken,
  hashPassword,
  verifyRefreshToken,
  TokenPayload,
} from '../auth/authUtils';
import { UnauthorizedError, BadRequestError, NotFoundError } from '../utils/errors';
import logger from '../config/logger';

const userRepo = new UserRepository();
const auditRepo = new AuditLogRepository();

export class AuthService {
  async login(email: string, password: string, ipAddress?: string) {
    const user = await userRepo.findByEmail(email);
    if (!user || !user.isActive) {
      throw new UnauthorizedError('Invalid credentials');
    }

    const isMatch = await comparePassword(password, user.password);
    if (!isMatch) {
      // Create failure audit log
      await auditRepo.create({
        userId: user.id,
        action: 'LOGIN_FAILED',
        ipAddress,
        details: 'Incorrect password entered.',
      });
      throw new UnauthorizedError('Invalid credentials');
    }

    const payload: TokenPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
    };

    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);

    // Create success audit log
    await auditRepo.create({
      userId: user.id,
      action: 'USER_LOGIN',
      ipAddress,
      details: `Successful login. Role: ${user.role}`,
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        phone: user.phone,
        doctorId: user.doctor?.id || null,
      },
      accessToken,
      refreshToken,
    };
  }

  async refreshToken(token: string) {
    try {
      const decoded = verifyRefreshToken(token);
      const user = await userRepo.findById(decoded.userId);
      if (!user || !user.isActive) {
        throw new UnauthorizedError('User no longer exists or is suspended');
      }

      const payload: TokenPayload = {
        userId: user.id,
        email: user.email,
        role: user.role,
      };

      const accessToken = generateAccessToken(payload);
      return { accessToken };
    } catch (error) {
      throw new UnauthorizedError('Invalid refresh token');
    }
  }

  async changePassword(userId: string, current: string, newPass: string, ipAddress?: string) {
    const user = await userRepo.findById(userId);
    if (!user) {
      throw new NotFoundError('User not found');
    }

    const isMatch = await comparePassword(current, user.password);
    if (!isMatch) {
      throw new BadRequestError('Current password is incorrect');
    }

    const encrypted = await hashPassword(newPass);
    await userRepo.update(userId, { password: encrypted });

    await auditRepo.create({
      userId,
      action: 'PASSWORD_CHANGED',
      ipAddress,
      details: 'User changed their password.',
    });

    return { success: true };
  }

  async resetPasswordInitiate(email: string, ipAddress?: string) {
    const user = await userRepo.findByEmail(email);
    if (!user) {
      // To prevent account enumeration, return success even if user isn't found
      return { message: 'If this email exists, a reset link will be sent.' };
    }

    // In a real application, email would be dispatched.
    // For demo/realistic mockup, we write the reset code to the log.
    logger.info(`RESET_PASSWORD: User ${email} requested reset. Reset token sent. Code: 123456`);
    
    await auditRepo.create({
      userId: user.id,
      action: 'PASSWORD_RESET_REQUESTED',
      ipAddress,
      details: 'Initiated password reset request.',
    });

    return { message: 'If this email exists, a reset link will be sent.' };
  }

  async resetPasswordConfirm(email: string, code: string, newPass: string, ipAddress?: string) {
    if (code !== '123456') {
      throw new BadRequestError('Invalid reset code');
    }

    const user = await userRepo.findByEmail(email);
    if (!user) {
      throw new NotFoundError('User not found');
    }

    const encrypted = await hashPassword(newPass);
    await userRepo.update(user.id, { password: encrypted });

    await auditRepo.create({
      userId: user.id,
      action: 'PASSWORD_RESET_CONFIRMED',
      ipAddress,
      details: 'Password was successfully reset using code.',
    });

    return { success: true };
  }
}
