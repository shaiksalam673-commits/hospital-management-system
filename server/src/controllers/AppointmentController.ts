import { Request, Response, NextFunction } from 'express';
import { AppointmentService } from '../services/AppointmentService';

const appointmentService = new AppointmentService();

export class AppointmentController {
  async getAppointments(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { patientId, doctorId, status, date } = req.query;

      const filters: any = {};
      if (patientId) filters.patientId = patientId as string;
      if (doctorId) filters.doctorId = doctorId as string;
      if (status) filters.status = status as string;
      if (date) filters.date = date as string;

      const appointments = await appointmentService.getAppointments(filters);

      res.status(200).json({
        status: 'success',
        data: appointments,
      });
    } catch (error) {
      next(error);
    }
  }

  async getAppointmentById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const app = await appointmentService.getAppointmentById(id);

      res.status(200).json({
        status: 'success',
        data: app,
      });
    } catch (error) {
      next(error);
    }
  }

  async bookAppointment(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const app = await appointmentService.bookAppointment(req.body);
      res.status(201).json({
        status: 'success',
        data: app,
      });
    } catch (error) {
      next(error);
    }
  }

  async rescheduleAppointment(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const { dateTime } = req.body;

      const app = await appointmentService.rescheduleAppointment(id, dateTime);

      res.status(200).json({
        status: 'success',
        data: app,
      });
    } catch (error) {
      next(error);
    }
  }

  async cancelAppointment(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const app = await appointmentService.cancelAppointment(id);

      res.status(200).json({
        status: 'success',
        data: app,
      });
    } catch (error) {
      next(error);
    }
  }

  async completeAppointment(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const app = await appointmentService.completeAppointment(id);

      res.status(200).json({
        status: 'success',
        data: app,
      });
    } catch (error) {
      next(error);
    }
  }
}
