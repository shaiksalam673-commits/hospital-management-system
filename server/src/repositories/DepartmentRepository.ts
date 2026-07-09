import prisma from '../config/prisma';
import { Department, Prisma } from '@prisma/client';

export class DepartmentRepository {
  async findById(id: string): Promise<Department | null> {
    return prisma.department.findUnique({ where: { id } });
  }

  async findAll(): Promise<Department[]> {
    return prisma.department.findMany({
      orderBy: { name: 'asc' },
    });
  }

  async create(data: Prisma.DepartmentCreateInput): Promise<Department> {
    return prisma.department.create({ data });
  }

  async update(id: string, data: Prisma.DepartmentUpdateInput): Promise<Department> {
    return prisma.department.update({ where: { id }, data });
  }

  async delete(id: string): Promise<Department> {
    return prisma.department.delete({ where: { id } });
  }
}
