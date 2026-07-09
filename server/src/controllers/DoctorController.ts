import { Request, Response, NextFunction } from 'express';
import { DoctorService } from '../services/DoctorService';

const doctorService = new DoctorService();

export class DoctorController {
  async getDoctors(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { departmentId, availability, search } = req.query;

      const filters: any = {};
      if (departmentId) filters.departmentId = departmentId as string;
      if (availability !== undefined) filters.availability = availability === 'true';
      if (search) filters.search = search as string;

      const doctors = await doctorService.getDoctors(filters);

      res.status(200).json({
        status: 'success',
        data: doctors,
      });
    } catch (error) {
      next(error);
    }
  }

  async getDoctorById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const doctor = await doctorService.getDoctorById(id);

      res.status(200).json({
        status: 'success',
        data: doctor,
      });
    } catch (error) {
      next(error);
    }
  }

  async createDoctor(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const doctor = await doctorService.createDoctor(req.body);
      res.status(201).json({
        status: 'success',
        data: doctor,
      });
    } catch (error) {
      next(error);
    }
  }

  async updateDoctor(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const doctor = await doctorService.updateDoctor(id, req.body);

      res.status(200).json({
        status: 'success',
        data: doctor,
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteDoctor(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      await doctorService.deleteDoctor(id);

      res.status(200).json({
        status: 'success',
        message: 'Doctor profile and user account deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  async getDepartments(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const departments = await require('../config/prisma').default.department.findMany({
        orderBy: { name: 'asc' },
      });
      res.status(200).json({
        status: 'success',
        data: departments,
      });
    } catch (error) {
      next(error);
    }
  }
}
