import { Router } from 'express';
import { BillController } from '../controllers/BillController';
import { validateRequest } from '../middleware/validate';
import { requireAuth, requireRole } from '../middleware/authGuard';
import { BillSchema, PaymentSchema } from '../validators/schemas';

const router = Router();
const controller = new BillController();

router.use(requireAuth);

router.get('/', requireRole(['ADMIN', 'RECEPTIONIST']), controller.getBills);
router.get('/:id', requireRole(['ADMIN', 'RECEPTIONIST', 'DOCTOR']), controller.getBillById);

router.post('/', requireRole(['ADMIN', 'RECEPTIONIST']), validateRequest(BillSchema), controller.createInvoice);
router.post('/:id/payments', requireRole(['ADMIN', 'RECEPTIONIST']), validateRequest(PaymentSchema), controller.addPayment);

export default router;
