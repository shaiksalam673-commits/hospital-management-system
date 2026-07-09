import { Router } from 'express';
import { PatientController } from '../controllers/PatientController';
import { validateRequest } from '../middleware/validate';
import { requireAuth, requireRole } from '../middleware/authGuard';
import { PatientSchema } from '../validators/schemas';

const router = Router();
const controller = new PatientController();

router.use(requireAuth);

router.get('/', requireRole(['ADMIN', 'DOCTOR', 'RECEPTIONIST']), controller.getPatients);
router.get('/:id', requireRole(['ADMIN', 'DOCTOR', 'RECEPTIONIST']), controller.getPatientById);
router.post('/', requireRole(['ADMIN', 'RECEPTIONIST']), validateRequest(PatientSchema), controller.createPatient);
router.put('/:id', requireRole(['ADMIN', 'RECEPTIONIST']), validateRequest(PatientSchema), controller.updatePatient);
router.delete('/:id', requireRole(['ADMIN']), controller.deletePatient);

export default router;
