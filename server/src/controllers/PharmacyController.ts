import { Request, Response, NextFunction } from 'express';
import { PharmacyService } from '../services/PharmacyService';

const pharmacyService = new PharmacyService();

export class PharmacyController {
  // Medicines
  async getMedicines(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { search, lowStock, expired } = req.query;

      const filters: any = {};
      if (search) filters.search = search as string;
      if (lowStock !== undefined) filters.lowStock = lowStock === 'true';
      if (expired !== undefined) filters.expired = expired === 'true';

      const medicines = await pharmacyService.getMedicines(filters);

      res.status(200).json({
        status: 'success',
        data: medicines,
      });
    } catch (error) {
      next(error);
    }
  }

  async getMedicineById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const medicine = await pharmacyService.getMedicineById(id);

      res.status(200).json({
        status: 'success',
        data: medicine,
      });
    } catch (error) {
      next(error);
    }
  }

  async createMedicine(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const medicine = await pharmacyService.createMedicine(req.body);
      res.status(201).json({
        status: 'success',
        data: medicine,
      });
    } catch (error) {
      next(error);
    }
  }

  async updateMedicine(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const medicine = await pharmacyService.updateMedicine(id, req.body);

      res.status(200).json({
        status: 'success',
        data: medicine,
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteMedicine(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      await pharmacyService.deleteMedicine(id);

      res.status(200).json({
        status: 'success',
        message: 'Medicine record deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  // Suppliers
  async getSuppliers(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const suppliers = await pharmacyService.getSuppliers();
      res.status(200).json({
        status: 'success',
        data: suppliers,
      });
    } catch (error) {
      next(error);
    }
  }

  async createSupplier(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const supplier = await pharmacyService.createSupplier(req.body);
      res.status(201).json({
        status: 'success',
        data: supplier,
      });
    } catch (error) {
      next(error);
    }
  }

  async updateSupplier(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const supplier = await pharmacyService.updateSupplier(id, req.body);

      res.status(200).json({
        status: 'success',
        data: supplier,
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteSupplier(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      await pharmacyService.deleteSupplier(id);

      res.status(200).json({
        status: 'success',
        message: 'Supplier deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  }
}
