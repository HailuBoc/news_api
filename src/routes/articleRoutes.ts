import { Router } from 'express';
import { authenticate, authorOnly } from '../middleware/auth';
import {
  createArticle,
  getArticle,
  updateArticle,
  deleteArticle,
  getArticles,
} from '../controllers/articleController';

const router = Router();

// Public feed - no authentication required
router.get('/', getArticles);

// Get single article - no authentication required
router.get('/:id', getArticle);

// Author-only routes
router.post('/', authenticate, authorOnly, createArticle);
router.put('/:id', authenticate, authorOnly, updateArticle);
router.delete('/:id', authenticate, authorOnly, deleteArticle);

export default router;
