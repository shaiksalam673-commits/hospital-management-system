import { Request, Response, NextFunction } from 'express';
import { BillService } from '../services/BillService';

const billService = new BillService();

export class BillController {
  async getBills(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { patientId, status } = req.query;

      const filters: any = {};
      if (patientId) filters.patientId = patientId as string;
      if (status) filters.status = status as string;

      const bills = await billService.getBills(filters);

      res.status(200).json({
        status: 'success',
        data: bills,
      });
    } catch (error) {
      next(error);
    }
  }

  async getBillById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const bill = await billService.getBillById(id);

      res.status(200).json({
        status: 'success',
        data: bill,
      });
    } catch (error) {
      next(error);
    }
  }

  async createInvoice(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const bill = await billService.createInvoice(req.body);
      res.status(201).json({
        status: 'success',
        data: bill,
      });
    } catch (error) {
      next(error);
    }
  }

  async addPayment(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const payment = await billService.addPayment(id, req.body);

      res.status(200).json({
        status: 'success',
        data: payment,
      });
    } catch (error) {
      next(error);
    }
  }
}
