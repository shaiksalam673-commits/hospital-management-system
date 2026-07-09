import prisma from '../config/prisma';
import { HospitalSettings, Prisma } from '@prisma/client';

export class SettingsRepository {
  async getSettings(): Promise<HospitalSettings> {
    // We always assume there is exactly one record with ID 1
    const settings = await prisma.hospitalSettings.findUnique({
      where: { id: 1 },
    });

    if (!settings) {
      // Fallback in case seeding was skipped
      return prisma.hospitalSettings.create({
        data: { id: 1 },
      });
    }

    return settings;
  }

  async updateSettings(data: Prisma.HospitalSettingsUpdateInput): Promise<HospitalSettings> {
    return prisma.hospitalSettings.update({
      where: { id: 1 },
      data,
    });
  }
}
