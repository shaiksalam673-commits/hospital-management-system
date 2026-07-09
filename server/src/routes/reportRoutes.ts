import { Router } from 'express';
import { ReportController } from '../controllers/ReportController';
import { requireAuth, requireRole } from '../middleware/authGuard';

const router = Router();
const controller = new ReportController();

router.use(requireAuth);

router.get('/dashboard-stats', requireRole(['ADMIN', 'DOCTOR', 'RECEPTIONIST']), controller.getDashboardStats);

router.get('/export/patients', requireRole(['ADMIN']), controller.exportPatients);
router.get('/export/doctors', requireRole(['ADMIN']), controller.exportDoctors);
router.get('/export/revenue', requireRole(['ADMIN']), controller.exportRevenue);
router.get('/export/appointments', requireRole(['ADMIN']), controller.exportAppointments);

export default router;
