import { MedicineRepository, MedicineFilterArgs } from '../repositories/MedicineRepository';
import { SupplierRepository } from '../repositories/SupplierRepository';
import { NotFoundError, BadRequestError } from '../utils/errors';
import { Medicine, Supplier } from '@prisma/client';

const medRepo = new MedicineRepository();
const supplierRepo = new SupplierRepository();

export class PharmacyService {
  async getMedicines(filters: MedicineFilterArgs): Promise<any[]> {
    return medRepo.findAll(filters);
  }

  async getMedicineById(id: string): Promise<any> {
    const med = await medRepo.findById(id);
    if (!med) {
      throw new NotFoundError('Medicine record not found');
    }
    return med;
  }

  async createMedicine(data: any): Promise<Medicine> {
    const existing = await medRepo.findByCode(data.code);
    if (existing) {
      throw new BadRequestError('A medicine with this code already exists in the system');
    }

    const supplier = await supplierRepo.findById(data.supplierId);
    if (!supplier) {
      throw new NotFoundError('Selected supplier does not exist');
    }

    return medRepo.create({
      code: data.code,
      name: data.name,
      batchNumber: data.batchNumber,
      expiryDate: new Date(data.expiryDate),
      supplierId: data.supplierId,
      purchasePrice: parseFloat(data.purchasePrice),
      sellingPrice: parseFloat(data.sellingPrice),
      currentStock: parseInt(data.currentStock, 10),
      minimumStock: parseInt(data.minimumStock || '10', 10),
    });
  }

  async updateMedicine(id: string, data: any): Promise<Medicine> {
    const medicine = await medRepo.findById(id);
    if (!medicine) {
      throw new NotFoundError('Medicine record not found');
    }

    const payload: any = { ...data };
    if (data.expiryDate) payload.expiryDate = new Date(data.expiryDate);
    if (data.purchasePrice) payload.purchasePrice = parseFloat(data.purchasePrice);
    if (data.sellingPrice) payload.sellingPrice = parseFloat(data.sellingPrice);
    if (data.currentStock !== undefined) payload.currentStock = parseInt(data.currentStock, 10);
    if (data.minimumStock !== undefined) payload.minimumStock = parseInt(data.minimumStock, 10);

    return medRepo.update(id, payload);
  }

  async deleteMedicine(id: string): Promise<Medicine> {
    const medicine = await medRepo.findById(id);
    if (!medicine) {
      throw new NotFoundError('Medicine record not found');
    }
    return medRepo.delete(id);
  }

  // Suppliers Management
  async getSuppliers(): Promise<Supplier[]> {
    return supplierRepo.findAll();
  }

  async getSupplierById(id: string): Promise<Supplier> {
    const supplier = await supplierRepo.findById(id);
    if (!supplier) {
      throw new NotFoundError('Supplier record not found');
    }
    return supplier;
  }

  async createSupplier(data: any): Promise<Supplier> {
    return supplierRepo.create(data);
  }

  async updateSupplier(id: string, data: any): Promise<Supplier> {
    const existing = await supplierRepo.findById(id);
    if (!existing) {
      throw new NotFoundError('Supplier record not found');
    }
    return supplierRepo.update(id, data);
  }

  async deleteSupplier(id: string): Promise<Supplier> {
    const existing = await supplierRepo.findById(id);
    if (!existing) {
      throw new NotFoundError('Supplier record not found');
    }
    return supplierRepo.delete(id);
  }
}
