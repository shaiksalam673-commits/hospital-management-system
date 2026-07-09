import prisma from '../config/prisma';
import { LaboratoryReport, Prisma } from '@prisma/client';

export interface LabFilterArgs {
  patientId?: string;
  doctorId?: string;
  status?: string;
}

export class LaboratoryRepository {
  async findById(id: string): Promise<any | null> {
    return prisma.laboratoryReport.findUnique({
      where: { id },
      include: {
        patient: true,
        doctor: {
          include: { user: true },
        },
      },
    });
  }

  async findAll(filter: LabFilterArgs): Promise<any[]> {
    const where: Prisma.LaboratoryReportWhereInput = {};

    if (filter.patientId) {
      where.patientId = filter.patientId;
    }

    if (filter.doctorId) {
      where.doctorId = filter.doctorId;
    }

    if (filter.status) {
      where.status = filter.status;
    }

    return prisma.laboratoryReport.findMany({
      where,
      include: {
        patient: {
          select: {
            id: true,
            mrn: true,
            name: true,
          },
        },
        doctor: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
      orderBy: {
        testDate: 'desc',
      },
    });
  }

  async create(data: Prisma.LaboratoryReportUncheckedCreateInput): Promise<LaboratoryReport> {
    return prisma.laboratoryReport.create({ data });
  }

  async update(id: string, data: Prisma.LaboratoryReportUncheckedUpdateInput): Promise<LaboratoryReport> {
    return prisma.laboratoryReport.update({
      where: { id },
      data,
    });
  }

  async delete(id: string): Promise<LaboratoryReport> {
    return prisma.laboratoryReport.delete({
      where: { id },
    });
  }
}
