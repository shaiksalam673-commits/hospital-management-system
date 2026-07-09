import { BillRepository, BillFilterArgs } from '../repositories/BillRepository';
import { PatientRepository } from '../repositories/PatientRepository';
import { NotFoundError, BadRequestError } from '../utils/errors';
import { Bill, Payment } from '@prisma/client';

const billRepo = new BillRepository();
const patientRepo = new PatientRepository();

export class BillService {
  async getBills(filters: BillFilterArgs): Promise<any[]> {
    return billRepo.findAll(filters);
  }

  async getBillById(id: string): Promise<any> {
    const bill = await billRepo.findById(id);
    if (!bill) {
      throw new NotFoundError('Invoice record not found');
    }
    return bill;
  }

  async createInvoice(data: any): Promise<Bill> {
    const patient = await patientRepo.findById(data.patientId);
    if (!patient) {
      throw new NotFoundError('Patient record not found');
    }

    // Generate invoice number
    let isUnique = false;
    let invoiceNumber = '';
    while (!isUnique) {
      const year = new Date().getFullYear();
      const randNum = Math.floor(100000 + Math.random() * 900000);
      invoiceNumber = `INV-${year}${randNum}`;
      const existing = await billRepo.findByInvoiceNumber(invoiceNumber);
      if (!existing) {
        isUnique = true;
      }
    }

    const consult = parseFloat(data.consultationCharges || '0');
    const medicine = parseFloat(data.medicineCharges || '0');
    const lab = parseFloat(data.labCharges || '0');
    const discount = parseFloat(data.discount || '0');

    const subtotal = consult + medicine + lab - discount;
    if (subtotal < 0) {
      throw new BadRequestError('Discount cannot exceed sum of charges');
    }

    const tax = subtotal * 0.05; // 5% flat tax
    const total = subtotal + tax;

    return billRepo.create({
      invoiceNumber,
      patientId: data.patientId,
      appointmentId: data.appointmentId || null,
      consultationCharges: consult,
      medicineCharges: medicine,
      labCharges: lab,
      discount,
      tax,
      total,
      status: 'UNPAID',
    });
  }

  async addPayment(billId: string, paymentData: any): Promise<Payment> {
    const bill = await billRepo.findById(billId);
    if (!bill) {
      throw new NotFoundError('Invoice record not found');
    }

    if (bill.status === 'PAID') {
      throw new BadRequestError('This invoice has already been fully paid');
    }

    const amount = parseFloat(paymentData.amount);
    if (amount <= 0) {
      throw new BadRequestError('Payment amount must be greater than zero');
    }

    // Calculate total payments so far
    const totalPaid = bill.payments.reduce((acc: number, curr: any) => acc + Number(curr.amount), 0);
    const remaining = Number(bill.total) - totalPaid;

    if (amount > remaining + 0.01) {
      throw new BadRequestError(`Payment exceeds the outstanding invoice balance of ${remaining.toFixed(2)}`);
    }

    // Generate transaction ID if not provided
    const transactionId = paymentData.transactionId || `TXN-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;

    return billRepo.addPayment({
      billId,
      amount,
      method: paymentData.method,
      transactionId,
    });
  }
}
