import prisma from '../config/prisma';
import { Medicine, Prisma } from '@prisma/client';

export interface MedicineFilterArgs {
  search?: string;
  lowStock?: boolean;
  expired?: boolean;
}

export class MedicineRepository {
  async findById(id: string): Promise<any | null> {
    return prisma.medicine.findUnique({
      where: { id },
      include: {
        supplier: true,
      },
    });
  }

  async findByCode(code: string): Promise<Medicine | null> {
    return prisma.medicine.findUnique({
      where: { code },
    });
  }

  async findAll(filter: MedicineFilterArgs): Promise<any[]> {
    const where: Prisma.MedicineWhereInput = {};

    if (filter.search) {
      where.OR = [
        { name: { contains: filter.search } },
        { code: { contains: filter.search } },
        { batchNumber: { contains: filter.search } },
      ];
    }

    if (filter.lowStock) {
      // Stock less than or equal to minimumStock
      where.currentStock = {
        lte: prisma.medicine.fields.minimumStock,
      };
    }

    if (filter.expired) {
      where.expiryDate = {
        lt: new Date(),
      };
    }

    return prisma.medicine.findMany({
      where,
      include: {
        supplier: true,
      },
      orderBy: {
        name: 'asc',
      },
    });
  }

  async create(data: Prisma.MedicineUncheckedCreateInput): Promise<Medicine> {
    return prisma.medicine.create({ data });
  }

  async update(id: string, data: Prisma.MedicineUncheckedUpdateInput): Promise<Medicine> {
    return prisma.medicine.update({
      where: { id },
      data,
    });
  }

  async delete(id: string): Promise<Medicine> {
    return prisma.medicine.delete({
      where: { id },
    });
  }
}
