import { Router } from 'express';
import { DoctorController } from '../controllers/DoctorController';
import { validateRequest } from '../middleware/validate';
import { requireAuth, requireRole } from '../middleware/authGuard';
import { DoctorSchema } from '../validators/schemas';

const router = Router();
const controller = new DoctorController();

router.use(requireAuth);

router.get('/', requireRole(['ADMIN', 'DOCTOR', 'RECEPTIONIST']), controller.getDoctors);
router.get('/departments', requireRole(['ADMIN', 'RECEPTIONIST', 'DOCTOR']), controller.getDepartments);
router.get('/:id', requireRole(['ADMIN', 'DOCTOR', 'RECEPTIONIST']), controller.getDoctorById);

// Admin-only updates
router.post('/', requireRole(['ADMIN']), validateRequest(DoctorSchema), controller.createDoctor);
router.put('/:id', requireRole(['ADMIN']), validateRequest(DoctorSchema), controller.updateDoctor);
router.delete('/:id', requireRole(['ADMIN']), controller.deleteDoctor);

export default router;
