import { Response } from 'express';
import { ArticleService } from '../services/articleService';
import { ReadLogService } from '../services/readLogService';
import { AuthRequest } from '../middleware/auth';
import { successResponse, errorResponse, paginatedResponse } from '../utils/response';

const articleService = new ArticleService();
const readLogService = new ReadLogService();

export const createArticle = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.userId) {
      res.status(401).json(errorResponse('Authentication required', ['User not authenticated']));
      return;
    }

    const article = await articleService.createArticle(req.body, req.userId);
    res.status(201).json(successResponse(article, 'Article created successfully'));
  } catch (error: any) {
    throw error;
  }
};

export const getArticle = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const article = await articleService.getArticleById(id, req.userId);
    
    // Non-blocking read log creation
    readLogService.createReadLog(id, req.userId);
    
    res.status(200).json(successResponse(article, 'Article retrieved successfully'));
  } catch (error: any) {
    if (error.message === 'Article not found') {
      res.status(404).json(errorResponse(error.message, ['Article does not exist or has been deleted']));
      return;
    }
    throw error;
  }
};

export const updateArticle = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.userId) {
      res.status(401).json(errorResponse('Authentication required', ['User not authenticated']));
      return;
    }

    const { id } = req.params;
    const article = await articleService.updateArticle(id, req.body, req.userId);
    res.status(200).json(successResponse(article, 'Article updated successfully'));
  } catch (error: any) {
    if (error.message === 'Article not found or access denied') {
      res.status(404).json(errorResponse(error.message, ['You can only modify your own articles']));
      return;
    }
    throw error;
  }
};

export const deleteArticle = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.userId) {
      res.status(401).json(errorResponse('Authentication required', ['User not authenticated']));
      return;
    }

    const { id } = req.params;
    await articleService.deleteArticle(id, req.userId);
    res.status(200).json(successResponse(null, 'Article deleted successfully'));
  } catch (error: any) {
    if (error.message === 'Article not found or access denied') {
      res.status(404).json(errorResponse(error.message, ['You can only delete your own articles']));
      return;
    }
    throw error;
  }
};

export const getArticles = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { page, pageSize, category, author, q } = req.query;
    
    const result = await articleService.getArticles({
      page: Number(page) || 1,
      pageSize: Number(pageSize) || 10,
      category: category as string,
      author: author as string,
      q: q as string,
    });

    res.status(200).json(
      paginatedResponse(
        result.articles,
        result.page,
        result.pageSize,
        result.total,
        'Articles retrieved successfully'
      )
    );
  } catch (error: any) {
    throw error;
  }
};
