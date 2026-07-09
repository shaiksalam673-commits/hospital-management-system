import { PatientRepository, PatientFilterArgs } from '../repositories/PatientRepository';
import { BadRequestError, NotFoundError } from '../utils/errors';
import { Patient } from '@prisma/client';

const patientRepo = new PatientRepository();

export class PatientService {
  async getPatients(filters: PatientFilterArgs) {
    const list = await patientRepo.findAll(filters);
    const total = await patientRepo.count(filters);

    return {
      data: list,
      pagination: {
        total,
        skip: filters.skip || 0,
        take: filters.take || 10,
      },
    };
  }

  async getPatientById(id: string): Promise<Patient> {
    const patient = await patientRepo.findById(id);
    if (!patient) {
      throw new NotFoundError('Patient profile not found');
    }
    return patient;
  }

  async createPatient(data: any): Promise<Patient> {
    // Generate unique MRN
    let isUnique = false;
    let mrn = '';
    while (!isUnique) {
      const randNum = Math.floor(10000 + Math.random() * 90000);
      mrn = `MRN-${randNum}`;
      const existing = await patientRepo.findByMrn(mrn);
      if (!existing) {
        isUnique = true;
      }
    }

    const payload = {
      ...data,
      mrn,
      dob: new Date(data.dob),
      age: parseInt(data.age, 10),
    };

    return patientRepo.create(payload);
  }

  async updatePatient(id: string, data: any): Promise<Patient> {
    const existing = await patientRepo.findById(id);
    if (!existing) {
      throw new NotFoundError('Patient profile not found');
    }

    const payload = { ...data };
    if (data.dob) payload.dob = new Date(data.dob);
    if (data.age) payload.age = parseInt(data.age, 10);

    return patientRepo.update(id, payload);
  }

  async deletePatient(id: string): Promise<Patient> {
    const existing = await patientRepo.findById(id);
    if (!existing) {
      throw new NotFoundError('Patient profile not found');
    }
    return patientRepo.delete(id);
  }
}
