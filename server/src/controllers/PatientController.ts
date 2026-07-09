import { Request, Response, NextFunction } from 'express';
import { PatientService } from '../services/PatientService';

const patientService = new PatientService();

export class PatientController {
  async getPatients(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { search, gender, bloodGroup, page, limit, sortBy, sortOrder } = req.query;

      const take = limit ? parseInt(limit as string, 10) : 10;
      const pageNum = page ? parseInt(page as string, 10) : 1;
      const skip = (pageNum - 1) * take;

      const result = await patientService.getPatients({
        search: search as string,
        gender: gender as string,
        bloodGroup: bloodGroup as string,
        skip,
        take,
        sortBy: sortBy as string,
        sortOrder: sortOrder as 'asc' | 'desc',
      });

      res.status(200).json({
        status: 'success',
        ...result,
      });
    } catch (error) {
      next(error);
    }
  }

  async getPatientById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const patient = await patientService.getPatientById(id);
      
      res.status(200).json({
        status: 'success',
        data: patient,
      });
    } catch (error) {
      next(error);
    }
  }

  async createPatient(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const patient = await patientService.createPatient(req.body);
      res.status(201).json({
        status: 'success',
        data: patient,
      });
    } catch (error) {
      next(error);
    }
  }

  async updatePatient(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const patient = await patientService.updatePatient(id, req.body);
      
      res.status(200).json({
        status: 'success',
        data: patient,
      });
    } catch (error) {
      next(error);
    }
  }

  async deletePatient(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      await patientService.deletePatient(id);
      
      res.status(200).json({
        status: 'success',
        message: 'Patient profile deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  }
}
