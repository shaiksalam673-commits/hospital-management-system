import prisma from '../config/prisma';
import { Doctor, Prisma } from '@prisma/client';

export interface DoctorFilterArgs {
  departmentId?: string;
  availability?: boolean;
  search?: string;
}

export class DoctorRepository {
  async findById(id: string): Promise<any | null> {
    return prisma.doctor.findUnique({
      where: { id },
      include: {
        user: true,
        department: true,
      },
    });
  }

  async findByUserId(userId: string): Promise<Doctor | null> {
    return prisma.doctor.findUnique({
      where: { userId },
      include: {
        user: true,
        department: true,
      },
    });
  }

  async findAll(filter: DoctorFilterArgs): Promise<any[]> {
    const where: Prisma.DoctorWhereInput = {};

    if (filter.departmentId) {
      where.departmentId = filter.departmentId;
    }

    if (filter.availability !== undefined) {
      where.availability = filter.availability;
    }

    if (filter.search) {
      where.user = {
        name: { contains: filter.search },
      };
    }

    return prisma.doctor.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            isActive: true,
          },
        },
        department: true,
      },
      orderBy: {
        user: {
          name: 'asc',
        },
      },
    });
  }

  async create(data: Prisma.DoctorUncheckedCreateInput): Promise<Doctor> {
    return prisma.doctor.create({ data });
  }

  async update(id: string, data: Prisma.DoctorUncheckedUpdateInput): Promise<Doctor> {
    return prisma.doctor.update({
      where: { id },
      data,
    });
  }

  async delete(id: string): Promise<Doctor> {
    return prisma.doctor.delete({
      where: { id },
    });
  }
}
