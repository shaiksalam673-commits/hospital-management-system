import { Request, Response, NextFunction } from 'express';
import { ReportService } from '../services/ReportService';

const reportService = new ReportService();

function convertToCSV(data: any[]): string {
  if (data.length === 0) return '';
  const headers = Object.keys(data[0]);
  const csvRows = [headers.join(',')];
  for (const row of data) {
    const values = headers.map((header) => {
      const val = row[header];
      if (val === null || val === undefined) return '""';
      const escaped = String(val).replace(/"/g, '""');
      return `"${escaped}"`;
    });
    csvRows.push(values.join(','));
  }
  return csvRows.join('\r\n');
}

export class ReportController {
  async getDashboardStats(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const stats = await reportService.getDashboardStats();
      res.status(200).json({
        status: 'success',
        data: stats,
      });
    } catch (error) {
      next(error);
    }
  }

  async exportPatients(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await reportService.getPatientsExport();
      const csv = convertToCSV(data);

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=patients_report.csv');
      res.status(200).send(csv);
    } catch (error) {
      next(error);
    }
  }

  async exportDoctors(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await reportService.getDoctorsExport();
      const csv = convertToCSV(data);

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=doctors_report.csv');
      res.status(200).send(csv);
    } catch (error) {
      next(error);
    }
  }

  async exportRevenue(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await reportService.getRevenueExport();
      const csv = convertToCSV(data);

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=revenue_report.csv');
      res.status(200).send(csv);
    } catch (error) {
      next(error);
    }
  }

  async exportAppointments(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await reportService.getAppointmentsExport();
      const csv = convertToCSV(data);

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=appointments_report.csv');
      res.status(200).send(csv);
    } catch (error) {
      next(error);
    }
  }
}
