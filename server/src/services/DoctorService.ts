import { DoctorRepository, DoctorFilterArgs } from '../repositories/DoctorRepository';
import { UserRepository } from '../repositories/UserRepository';
import { hashPassword } from '../auth/authUtils';
import { NotFoundError, BadRequestError } from '../utils/errors';
import prisma from '../config/prisma';
import { Doctor } from '@prisma/client';

const docRepo = new DoctorRepository();
const userRepo = new UserRepository();

export class DoctorService {
  async getDoctors(filters: DoctorFilterArgs): Promise<any[]> {
    return docRepo.findAll(filters);
  }

  async getDoctorById(id: string): Promise<any> {
    const doctor = await docRepo.findById(id);
    if (!doctor) {
      throw new NotFoundError('Doctor record not found');
    }
    return doctor;
  }

  async createDoctor(data: any): Promise<Doctor> {
    const existingUser = await userRepo.findByEmail(data.email);
    if (existingUser) {
      throw new BadRequestError('A user with this email address already exists');
    }

    const encrypted = await hashPassword(data.password || 'Password@123');

    return prisma.$transaction(async (tx) => {
      // Create nested User account
      const user = await tx.user.create({
        data: {
          email: data.email,
          password: encrypted,
          name: data.name,
          role: 'DOCTOR',
          phone: data.phone,
          isActive: true,
        },
      });

      // Create Doctor profile linked to User
      const doctor = await tx.doctor.create({
        data: {
          userId: user.id,
          departmentId: data.departmentId,
          specialization: data.specialization,
          qualification: data.qualification,
          experience: parseInt(data.experience, 10),
          workingHours: data.workingHours || '09:00 - 17:00',
          consultationFee: parseFloat(data.consultationFee),
          availability: data.availability !== undefined ? data.availability : true,
        },
      });

      return doctor;
    });
  }

  async updateDoctor(id: string, data: any): Promise<Doctor> {
    const doctor = await docRepo.findById(id);
    if (!doctor) {
      throw new NotFoundError('Doctor record not found');
    }

    return prisma.$transaction(async (tx) => {
      // Update linked User table
      if (data.email || data.name || data.phone || data.isActive !== undefined) {
        await tx.user.update({
          where: { id: doctor.userId },
          data: {
            email: data.email,
            name: data.name,
            phone: data.phone,
            isActive: data.isActive,
          },
        });
      }

      // Update Doctor table
      const updated = await tx.doctor.update({
        where: { id },
        data: {
          departmentId: data.departmentId,
          specialization: data.specialization,
          qualification: data.qualification,
          experience: data.experience ? parseInt(data.experience, 10) : undefined,
          workingHours: data.workingHours,
          consultationFee: data.consultationFee ? parseFloat(data.consultationFee) : undefined,
          availability: data.availability,
        },
      });

      return updated;
    });
  }

  async deleteDoctor(id: string): Promise<any> {
    const doctor = await docRepo.findById(id);
    if (!doctor) {
      throw new NotFoundError('Doctor record not found');
    }

    // Deleting the User cascades and deletes the Doctor record
    return prisma.user.delete({
      where: { id: doctor.userId },
    });
  }
}
