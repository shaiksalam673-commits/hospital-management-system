import { Router } from 'express';
import { AuthController } from '../controllers/AuthController';
import { validateRequest } from '../middleware/validate';
import { requireAuth } from '../middleware/authGuard';
import {
  LoginSchema,
  ChangePasswordSchema,
  ForgotPasswordSchema,
  ResetPasswordSchema,
} from '../validators/schemas';

const router = Router();
const controller = new AuthController();

router.post('/login', validateRequest(LoginSchema), controller.login);
router.post('/refresh', controller.refresh);
router.post('/logout', controller.logout);

router.post('/forgot-password', validateRequest(ForgotPasswordSchema), controller.forgotPassword);
router.post('/reset-password', validateRequest(ResetPasswordSchema), controller.resetPassword);

// Protected routes
router.post('/change-password', requireAuth, validateRequest(ChangePasswordSchema), controller.changePassword);

export default router;
