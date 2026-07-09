import { Request, Response, NextFunction } from 'express';
import { LaboratoryService } from '../services/LaboratoryService';

const labService = new LaboratoryService();

export class LaboratoryController {
  async getReports(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { patientId, doctorId, status } = req.query;

      const filters: any = {};
      if (patientId) filters.patientId = patientId as string;
      if (doctorId) filters.doctorId = doctorId as string;
      if (status) filters.status = status as string;

      const reports = await labService.getReports(filters);

      res.status(200).json({
        status: 'success',
        data: reports,
      });
    } catch (error) {
      next(error);
    }
  }

  async getReportById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const report = await labService.getReportById(id);

      res.status(200).json({
        status: 'success',
        data: report,
      });
    } catch (error) {
      next(error);
    }
  }

  async requestTest(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const report = await labService.requestTest(req.body);
      res.status(201).json({
        status: 'success',
        data: report,
      });
    } catch (error) {
      next(error);
    }
  }

  async completeReport(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const { resultSummary } = req.body;
      const attachmentUrl = req.file ? `/uploads/reports/${req.file.filename}` : undefined;

      const report = await labService.completeReport(id, resultSummary, attachmentUrl);

      res.status(200).json({
        status: 'success',
        data: report,
      });
    } catch (error) {
      next(error);
    }
  }

  async cancelReport(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const report = await labService.cancelReport(id);

      res.status(200).json({
        status: 'success',
        data: report,
      });
    } catch (error) {
      next(error);
    }
  }
}
