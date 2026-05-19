import { ArticleService } from '../services/articleService';

// Mock Prisma
jest.mock('@prisma/client', () => ({
  PrismaClient: jest.fn().mockImplementation(() => ({
    article: {
      create: jest.fn(),
      findFirst: jest.fn(),
      update: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
    },
  })),
}));

describe('ArticleService', () => {
  let articleService: ArticleService;
  let mockPrisma: any;

  beforeEach(() => {
    const { PrismaClient } = require('@prisma/client');
    mockPrisma = new PrismaClient();
    articleService = new ArticleService();
    jest.clearAllMocks();
  });

  describe('createArticle', () => {
    it('should create an article successfully', async () => {
      const articleData = {
        title: 'Test Article',
        content: 'This is a test article content that is at least 50 characters long.',
        category: 'Technology',
        status: 'PUBLISHED',
      };

      const authorId = 'author-123';

      const mockArticle = {
        id: 'article-123',
        ...articleData,
        authorId,
        author: {
          id: authorId,
          name: 'John Doe',
          email: 'john@example.com',
        },
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      (mockPrisma.article.create as jest.Mock).mockResolvedValue(mockArticle);

      const result = await articleService.createArticle(articleData, authorId);

      expect(mockPrisma.article.create).toHaveBeenCalled();
      expect(result).toHaveProperty('id');
      expect(result.title).toBe(articleData.title);
    });
  });

  describe('getArticleById', () => {
    it('should get an article by id', async () => {
      const mockArticle = {
        id: 'article-123',
        title: 'Test Article',
        content: 'Content here',
        category: 'Technology',
        status: 'PUBLISHED',
        authorId: 'author-123',
        author: {
          id: 'author-123',
          name: 'John Doe',
          email: 'john@example.com',
        },
        deletedAt: null,
      };

      (mockPrisma.article.findFirst as jest.Mock).mockResolvedValue(mockArticle);

      const result = await articleService.getArticleById('article-123');

      expect(result).toEqual(mockArticle);
    });

    it('should throw error if article not found', async () => {
      (mockPrisma.article.findFirst as jest.Mock).mockResolvedValue(null);

      await expect(articleService.getArticleById('article-123')).rejects.toThrow(
        'Article not found'
      );
    });
  });

  describe('updateArticle', () => {
    it('should update an article successfully', async () => {
      const updateData = {
        title: 'Updated Title',
      };

      const authorId = 'author-123';

      const existingArticle = {
        id: 'article-123',
        title: 'Original Title',
        authorId,
        deletedAt: null,
      };

      const updatedArticle = {
        ...existingArticle,
        title: updateData.title,
        author: {
          id: authorId,
          name: 'John Doe',
          email: 'john@example.com',
        },
      };

      (mockPrisma.article.findFirst as jest.Mock).mockResolvedValue(existingArticle);
      (mockPrisma.article.update as jest.Mock).mockResolvedValue(updatedArticle);

      const result = await articleService.updateArticle('article-123', updateData, authorId);

      expect(result.title).toBe(updateData.title);
    });

    it('should throw error if article not found or access denied', async () => {
      (mockPrisma.article.findFirst as jest.Mock).mockResolvedValue(null);

      await expect(
        articleService.updateArticle('article-123', { title: 'New' }, 'author-123')
      ).rejects.toThrow('Article not found or access denied');
    });
  });

  describe('deleteArticle', () => {
    it('should soft delete an article successfully', async () => {
      const authorId = 'author-123';

      const existingArticle = {
        id: 'article-123',
        title: 'Test Article',
        authorId,
        deletedAt: null,
      };

      (mockPrisma.article.findFirst as jest.Mock).mockResolvedValue(existingArticle);
      (mockPrisma.article.update as jest.Mock).mockResolvedValue({
        ...existingArticle,
        deletedAt: new Date(),
      });

      const result = await articleService.deleteArticle('article-123', authorId);

      expect(result.deletedAt).toBeDefined();
    });

    it('should throw error if article not found or access denied', async () => {
      (mockPrisma.article.findFirst as jest.Mock).mockResolvedValue(null);

      await expect(
        articleService.deleteArticle('article-123', 'author-123')
      ).rejects.toThrow('Article not found or access denied');
    });
  });

  describe('getArticles', () => {
    it('should get articles with pagination', async () => {
      const mockArticles = [
        {
          id: 'article-1',
          title: 'Article 1',
          status: 'PUBLISHED',
          deletedAt: null,
          author: { id: 'author-1', name: 'John', email: 'john@example.com' },
        },
        {
          id: 'article-2',
          title: 'Article 2',
          status: 'PUBLISHED',
          deletedAt: null,
          author: { id: 'author-2', name: 'Jane', email: 'jane@example.com' },
        },
      ];

      (mockPrisma.article.findMany as jest.Mock).mockResolvedValue(mockArticles);
      (mockPrisma.article.count as jest.Mock).mockResolvedValue(2);

      const result = await articleService.getArticles({
        page: 1,
        pageSize: 10,
      });

      expect(result.articles).toHaveLength(2);
      expect(result.total).toBe(2);
    });

    it('should filter by category', async () => {
      (mockPrisma.article.findMany as jest.Mock).mockResolvedValue([]);
      (mockPrisma.article.count as jest.Mock).mockResolvedValue(0);

      await articleService.getArticles({
        page: 1,
        pageSize: 10,
        category: 'Technology',
      });

      expect(mockPrisma.article.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            category: 'Technology',
          }),
        })
      );
    });
  });
});
