import { Router } from 'express';
import { PharmacyController } from '../controllers/PharmacyController';
import { validateRequest } from '../middleware/validate';
import { requireAuth, requireRole } from '../middleware/authGuard';
import { MedicineSchema, SupplierSchema } from '../validators/schemas';

const router = Router();
const controller = new PharmacyController();

router.use(requireAuth);

// Medicines endpoints
router.get('/medicines', requireRole(['ADMIN', 'DOCTOR', 'RECEPTIONIST']), controller.getMedicines);
router.get('/medicines/:id', requireRole(['ADMIN', 'DOCTOR', 'RECEPTIONIST']), controller.getMedicineById);
router.post('/medicines', requireRole(['ADMIN', 'RECEPTIONIST']), validateRequest(MedicineSchema), controller.createMedicine);
router.put('/medicines/:id', requireRole(['ADMIN', 'RECEPTIONIST']), validateRequest(MedicineSchema), controller.updateMedicine);
router.delete('/medicines/:id', requireRole(['ADMIN']), controller.deleteMedicine);

// Suppliers endpoints
router.get('/suppliers', requireRole(['ADMIN', 'RECEPTIONIST']), controller.getSuppliers);
router.post('/suppliers', requireRole(['ADMIN', 'RECEPTIONIST']), validateRequest(SupplierSchema), controller.createSupplier);
router.put('/suppliers/:id', requireRole(['ADMIN', 'RECEPTIONIST']), validateRequest(SupplierSchema), controller.updateSupplier);
router.delete('/suppliers/:id', requireRole(['ADMIN']), controller.deleteSupplier);

export default router;
