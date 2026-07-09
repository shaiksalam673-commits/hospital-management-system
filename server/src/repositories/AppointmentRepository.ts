import prisma from '../config/prisma';
import { Appointment, Prisma } from '@prisma/client';

export interface AppointmentFilterArgs {
  patientId?: string;
  doctorId?: string;
  status?: string;
  date?: string; // YYYY-MM-DD
  startDate?: Date;
  endDate?: Date;
}

export class AppointmentRepository {
  async findById(id: string): Promise<any | null> {
    return prisma.appointment.findUnique({
      where: { id },
      include: {
        patient: true,
        doctor: {
          include: {
            user: true,
            department: true,
          },
        },
      },
    });
  }

  async findAll(filter: AppointmentFilterArgs): Promise<any[]> {
    const where: Prisma.AppointmentWhereInput = {};

    if (filter.patientId) {
      where.patientId = filter.patientId;
    }

    if (filter.doctorId) {
      where.doctorId = filter.doctorId;
    }

    if (filter.status) {
      where.status = filter.status;
    }

    if (filter.date) {
      const startOfDay = new Date(`${filter.date}T00:00:00.000Z`);
      const endOfDay = new Date(`${filter.date}T23:59:59.999Z`);
      where.dateTime = {
        gte: startOfDay,
        lte: endOfDay,
      };
    } else if (filter.startDate || filter.endDate) {
      where.dateTime = {};
      if (filter.startDate) {
        where.dateTime.gte = filter.startDate;
      }
      if (filter.endDate) {
        where.dateTime.lte = filter.endDate;
      }
    }

    return prisma.appointment.findMany({
      where,
      include: {
        patient: {
          select: {
            id: true,
            mrn: true,
            name: true,
            phone: true,
            email: true,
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
            department: true,
          },
        },
      },
      orderBy: {
        dateTime: 'asc',
      },
    });
  }

  async create(data: Prisma.AppointmentUncheckedCreateInput): Promise<Appointment> {
    return prisma.appointment.create({ data });
  }

  async update(id: string, data: Prisma.AppointmentUncheckedUpdateInput): Promise<Appointment> {
    return prisma.appointment.update({
      where: { id },
      data,
    });
  }
}
