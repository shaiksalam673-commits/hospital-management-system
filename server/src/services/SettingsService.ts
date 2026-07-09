import { SettingsRepository } from '../repositories/SettingsRepository';
import { HospitalSettings } from '@prisma/client';

const settingsRepo = new SettingsRepository();

export class SettingsService {
  async getSettings(): Promise<HospitalSettings> {
    return settingsRepo.getSettings();
  }

  async updateSettings(data: any): Promise<HospitalSettings> {
    const payload: any = {};
    
    if (data.name) payload.name = data.name;
    if (data.logoUrl) payload.logoUrl = data.logoUrl;
    if (data.phone) payload.phone = data.phone;
    if (data.email) payload.email = data.email;
    if (data.address) payload.address = data.address;
    if (data.primaryColor) payload.primaryColor = data.primaryColor;
    if (data.secondaryColor) payload.secondaryColor = data.secondaryColor;

    return settingsRepo.updateSettings(payload);
  }
}
