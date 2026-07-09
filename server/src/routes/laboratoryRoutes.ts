import { Router } from 'express';
import { LaboratoryController } from '../controllers/LaboratoryController';
import { requireAuth, requireRole } from '../middleware/authGuard';
import { upload } from '../config/multer';

const router = Router();
const controller = new LaboratoryController();

router.use(requireAuth);

router.get('/', requireRole(['ADMIN', 'DOCTOR', 'RECEPTIONIST']), controller.getReports);
router.get('/:id', requireRole(['ADMIN', 'DOCTOR', 'RECEPTIONIST']), controller.getReportById);

router.post('/request', requireRole(['ADMIN', 'DOCTOR']), controller.requestTest);
router.put('/:id/cancel', requireRole(['ADMIN', 'DOCTOR']), controller.cancelReport);

// Upload result PDF and complete the report
router.put(
  '/:id/complete',
  requireRole(['ADMIN', 'DOCTOR']),
  upload.single('report'),
  controller.completeReport
);

export default router;
