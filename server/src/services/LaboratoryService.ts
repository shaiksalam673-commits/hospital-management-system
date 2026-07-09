import { LaboratoryRepository, LabFilterArgs } from '../repositories/LaboratoryRepository';
import { PatientRepository } from '../repositories/PatientRepository';
import { DoctorRepository } from '../repositories/DoctorRepository';
import { NotFoundError } from '../utils/errors';
import { LaboratoryReport } from '@prisma/client';

const labRepo = new LaboratoryRepository();
const patientRepo = new PatientRepository();
const docRepo = new DoctorRepository();

export class LaboratoryService {
  async getReports(filters: LabFilterArgs): Promise<any[]> {
    return labRepo.findAll(filters);
  }

  async getReportById(id: string): Promise<any> {
    const report = await labRepo.findById(id);
    if (!report) {
      throw new NotFoundError('Laboratory report not found');
    }
    return report;
  }

  async requestTest(data: any): Promise<LaboratoryReport> {
    const patient = await patientRepo.findById(data.patientId);
    if (!patient) {
      throw new NotFoundError('Patient record not found');
    }

    const doctor = await docRepo.findById(data.doctorId);
    if (!doctor) {
      throw new NotFoundError('Doctor record not found');
    }

    return labRepo.create({
      testName: data.testName,
      patientId: data.patientId,
      doctorId: data.doctorId,
      status: 'PENDING',
    });
  }

  async completeReport(id: string, resultSummary: string, attachmentUrl?: string): Promise<LaboratoryReport> {
    const report = await labRepo.findById(id);
    if (!report) {
      throw new NotFoundError('Laboratory report not found');
    }

    return labRepo.update(id, {
      status: 'COMPLETED',
      resultSummary,
      attachmentUrl: attachmentUrl || report.attachmentUrl,
      testDate: new Date(),
    });
  }

  async cancelReport(id: string): Promise<LaboratoryReport> {
    const report = await labRepo.findById(id);
    if (!report) {
      throw new NotFoundError('Laboratory report not found');
    }

    return labRepo.update(id, {
      status: 'CANCELLED',
    });
  }
}
