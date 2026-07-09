import { Router } from 'express';
import { AppointmentController } from '../controllers/AppointmentController';
import { validateRequest } from '../middleware/validate';
import { requireAuth, requireRole } from '../middleware/authGuard';
import { AppointmentSchema, RescheduleSchema } from '../validators/schemas';

const router = Router();
const controller = new AppointmentController();

router.use(requireAuth);

router.get('/', requireRole(['ADMIN', 'DOCTOR', 'RECEPTIONIST']), controller.getAppointments);
router.get('/:id', requireRole(['ADMIN', 'DOCTOR', 'RECEPTIONIST']), controller.getAppointmentById);

router.post('/', requireRole(['ADMIN', 'RECEPTIONIST']), validateRequest(AppointmentSchema), controller.bookAppointment);
router.put('/:id/reschedule', requireRole(['ADMIN', 'RECEPTIONIST']), validateRequest(RescheduleSchema), controller.rescheduleAppointment);
router.put('/:id/cancel', requireRole(['ADMIN', 'DOCTOR', 'RECEPTIONIST']), controller.cancelAppointment);
router.put('/:id/complete', requireRole(['ADMIN', 'DOCTOR']), controller.completeAppointment);

export default router;
