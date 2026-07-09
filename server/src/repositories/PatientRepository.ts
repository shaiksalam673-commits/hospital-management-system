import prisma from '../config/prisma';
import { Patient, Prisma } from '@prisma/client';

export interface PatientFilterArgs {
  search?: string;
  gender?: string;
  bloodGroup?: string;
  skip?: number;
  take?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export class PatientRepository {
  async findById(id: string): Promise<Patient | null> {
    return prisma.patient.findUnique({
      where: { id },
      include: {
        appointments: {
          include: {
            doctor: {
              include: { user: true }
            }
          },
          orderBy: { dateTime: 'desc' }
        },
        bills: {
          orderBy: { createdAt: 'desc' }
        },
        labReports: {
          orderBy: { testDate: 'desc' }
        }
      }
    });
  }

  async findByMrn(mrn: string): Promise<Patient | null> {
    return prisma.patient.findUnique({
      where: { mrn },
    });
  }

  async buildWhereClause(filter: PatientFilterArgs): Promise<Prisma.PatientWhereInput> {
    const where: Prisma.PatientWhereInput = {};

    if (filter.gender) {
      where.gender = filter.gender;
    }

    if (filter.bloodGroup) {
      where.bloodGroup = filter.bloodGroup;
    }

    if (filter.search) {
      where.OR = [
        { name: { contains: filter.search } },
        { mrn: { contains: filter.search } },
        { phone: { contains: filter.search } },
        { email: { contains: filter.search } },
      ];
    }

    return where;
  }

  async findAll(filter: PatientFilterArgs): Promise<Patient[]> {
    const where = await this.buildWhereClause(filter);
    const orderField = filter.sortBy || 'createdAt';
    const orderDirection = filter.sortOrder || 'desc';

    return prisma.patient.findMany({
      where,
      skip: filter.skip,
      take: filter.take,
      orderBy: {
        [orderField]: orderDirection,
      },
    });
  }

  async count(filter: PatientFilterArgs): Promise<number> {
    const where = await this.buildWhereClause(filter);
    return prisma.patient.count({ where });
  }

  async create(data: Prisma.PatientCreateInput): Promise<Patient> {
    return prisma.patient.create({ data });
  }

  async update(id: string, data: Prisma.PatientUpdateInput): Promise<Patient> {
    return prisma.patient.update({
      where: { id },
      data,
    });
  }

  async delete(id: string): Promise<Patient> {
    return prisma.patient.delete({
      where: { id },
    });
  }
}
