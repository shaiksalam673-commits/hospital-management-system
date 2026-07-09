import { Request, Response, NextFunction } from 'express';
import { SettingsService } from '../services/SettingsService';

const settingsService = new SettingsService();

export class SettingsController {
  async getSettings(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const settings = await settingsService.getSettings();
      res.status(200).json({
        status: 'success',
        data: settings,
      });
    } catch (error) {
      next(error);
    }
  }

  async updateSettings(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const logoUrl = req.file ? `/uploads/logo/${req.file.filename}` : undefined;
      const data = {
        ...req.body,
        ...(logoUrl && { logoUrl }),
      };

      const settings = await settingsService.updateSettings(data);

      res.status(200).json({
        status: 'success',
        data: settings,
      });
    } catch (error) {
      next(error);
    }
  }
}
