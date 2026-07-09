import { AppointmentRepository, AppointmentFilterArgs } from '../repositories/AppointmentRepository';
import { DoctorRepository } from '../repositories/DoctorRepository';
import { PatientRepository } from '../repositories/PatientRepository';
import { NotFoundError, BadRequestError } from '../utils/errors';
import { Appointment } from '@prisma/client';

const appointmentRepo = new AppointmentRepository();
const docRepo = new DoctorRepository();
const patientRepo = new PatientRepository();

export class AppointmentService {
  async getAppointments(filters: AppointmentFilterArgs): Promise<any[]> {
    return appointmentRepo.findAll(filters);
  }

  async getAppointmentById(id: string): Promise<any> {
    const app = await appointmentRepo.findById(id);
    if (!app) {
      throw new NotFoundError('Appointment record not found');
    }
    return app;
  }

  async bookAppointment(data: any): Promise<Appointment> {
    const patient = await patientRepo.findById(data.patientId);
    if (!patient) {
      throw new NotFoundError('Patient record not found');
    }

    const doctor = await docRepo.findById(data.doctorId);
    if (!doctor || !doctor.availability) {
      throw new BadRequestError('Doctor is not available for booking');
    }

    const dateTime = new Date(data.dateTime);
    if (dateTime.getTime() < Date.now()) {
      throw new BadRequestError('Cannot book appointments in the past');
    }

    return appointmentRepo.create({
      patientId: data.patientId,
      doctorId: data.doctorId,
      dateTime,
      status: 'PENDING',
      notes: data.notes,
    });
  }

  async rescheduleAppointment(id: string, newDateTime: string): Promise<Appointment> {
    const app = await appointmentRepo.findById(id);
    if (!app) {
      throw new NotFoundError('Appointment record not found');
    }

    if (app.status === 'COMPLETED' || app.status === 'CANCELLED') {
      throw new BadRequestError(`Cannot reschedule a ${app.status.toLowerCase()} appointment`);
    }

    const dateVal = new Date(newDateTime);
    if (dateVal.getTime() < Date.now()) {
      throw new BadRequestError('Cannot reschedule appointments to a past date');
    }

    return appointmentRepo.update(id, {
      dateTime: dateVal,
      status: 'CONFIRMED',
    });
  }

  async cancelAppointment(id: string): Promise<Appointment> {
    const app = await appointmentRepo.findById(id);
    if (!app) {
      throw new NotFoundError('Appointment record not found');
    }

    return appointmentRepo.update(id, {
      status: 'CANCELLED',
    });
  }

  async completeAppointment(id: string): Promise<Appointment> {
    const app = await appointmentRepo.findById(id);
    if (!app) {
      throw new NotFoundError('Appointment record not found');
    }

    return appointmentRepo.update(id, {
      status: 'COMPLETED',
    });
  }
}
