import { Router } from 'express';
import { SettingsController } from '../controllers/SettingsController';
import { requireAuth, requireRole } from '../middleware/authGuard';
import { upload } from '../config/multer';

const router = Router();
const controller = new SettingsController();

router.use(requireAuth);

router.get('/', controller.getSettings);
router.put('/', requireRole(['ADMIN']), upload.single('logo'), controller.updateSettings);

export default router;
