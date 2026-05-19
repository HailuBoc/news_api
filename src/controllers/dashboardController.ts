import { Response } from 'express';
import { AnalyticsService } from '../services/analyticsService';
import { AuthRequest } from '../middleware/auth';
import { paginatedResponse } from '../utils/response';

const analyticsService = new AnalyticsService();

export const getAuthorDashboard = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.userId) {
      res.status(401).json({
        Success: false,
        Message: 'Authentication required',
        Object: null,
        Errors: ['User not authenticated'],
      });
      return;
    }

    const page = Number(req.query.page) || 1;
    const pageSize = Number(req.query.pageSize) || 10;

    const result = await analyticsService.getAuthorDashboard(req.userId, page, pageSize);

    res.status(200).json(
      paginatedResponse(
        result.articles,
        result.page,
        result.pageSize,
        result.total,
        'Dashboard data retrieved successfully'
      )
    );
  } catch (error: any) {
    throw error;
  }
};
