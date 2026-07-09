import prisma from '../config/prisma';
import { Bill, Payment, Prisma } from '@prisma/client';

export interface BillFilterArgs {
  patientId?: string;
  status?: string;
}

export class BillRepository {
  async findById(id: string): Promise<any | null> {
    return prisma.bill.findUnique({
      where: { id },
      include: {
        patient: true,
        appointment: {
          include: {
            doctor: {
              include: { user: true },
            },
          },
        },
        payments: true,
      },
    });
  }

  async findByInvoiceNumber(invoiceNumber: string): Promise<Bill | null> {
    return prisma.bill.findUnique({
      where: { invoiceNumber },
    });
  }

  async findAll(filter: BillFilterArgs): Promise<any[]> {
    const where: Prisma.BillWhereInput = {};

    if (filter.patientId) {
      where.patientId = filter.patientId;
    }

    if (filter.status) {
      where.status = filter.status;
    }

    return prisma.bill.findMany({
      where,
      include: {
        patient: {
          select: {
            id: true,
            mrn: true,
            name: true,
          },
        },
        payments: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async create(data: Prisma.BillUncheckedCreateInput): Promise<Bill> {
    return prisma.bill.create({ data });
  }

  async update(id: string, data: Prisma.BillUncheckedUpdateInput): Promise<Bill> {
    return prisma.bill.update({
      where: { id },
      data,
    });
  }

  async addPayment(data: Prisma.PaymentUncheckedCreateInput): Promise<Payment> {
    return prisma.$transaction(async (tx) => {
      // Create payment record
      const payment = await tx.payment.create({ data });

      // Calculate total paid so far
      const payments = await tx.payment.findMany({
        where: { billId: data.billId },
      });

      const totalPaid = payments.reduce((acc, curr) => acc + Number(curr.amount), 0);

      // Load bill to compare
      const bill = await tx.bill.findUniqueOrThrow({
        where: { id: data.billId },
      });

      const billTotal = Number(bill.total);

      // Determine status
      let newStatus = 'UNPAID';
      if (totalPaid >= billTotal) {
        newStatus = 'PAID';
      } else if (totalPaid > 0) {
        newStatus = 'PARTIAL';
      }

      // Update bill status
      await tx.bill.update({
        where: { id: data.billId },
        data: { status: newStatus },
      });

      return payment;
    });
  }
}
