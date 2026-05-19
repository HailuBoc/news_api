import { PrismaClient } from '@prisma/client';
import { createArticleSchema, updateArticleSchema, CreateArticleInput, UpdateArticleInput } from '../validators';

const prisma = new PrismaClient();

export class ArticleService {
  async createArticle(data: CreateArticleInput, authorId: string) {
    const validated = createArticleSchema.parse(data);

    const article = await prisma.article.create({
      data: {
        title: validated.title,
        content: validated.content,
        category: validated.category,
        status: validated.status,
        authorId,
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    return article;
  }

  async getArticleById(id: string, userId?: string) {
    const article = await prisma.article.findFirst({
      where: {
        id,
        deletedAt: null,
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    if (!article) {
      throw new Error('Article not found');
    }

    return article;
  }

  async updateArticle(id: string, data: UpdateArticleInput, authorId: string) {
    const validated = updateArticleSchema.parse(data);

    // Check if article exists and belongs to the author
    const existingArticle = await prisma.article.findFirst({
      where: {
        id,
        authorId,
        deletedAt: null,
      },
    });

    if (!existingArticle) {
      throw new Error('Article not found or access denied');
    }

    const article = await prisma.article.update({
      where: { id },
      data: validated,
      include: {
        author: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    return article;
  }

  async deleteArticle(id: string, authorId: string) {
    // Check if article exists and belongs to the author
    const existingArticle = await prisma.article.findFirst({
      where: {
        id,
        authorId,
        deletedAt: null,
      },
    });

    if (!existingArticle) {
      throw new Error('Article not found or access denied');
    }

    // Soft delete
    const article = await prisma.article.update({
      where: { id },
      data: {
        deletedAt: new Date(),
      },
    });

    return article;
  }

  async getArticles(params: {
    page: number;
    pageSize: number;
    category?: string;
    author?: string;
    q?: string;
  }) {
    const { page, pageSize, category, author, q } = params;
    const skip = (page - 1) * pageSize;

    const where: any = {
      deletedAt: null,
      status: 'PUBLISHED',
    };

    if (category) {
      where.category = category;
    }

    if (author) {
      where.author = {
        name: {
          contains: author,
          mode: 'insensitive',
        },
      };
    }

    if (q) {
      where.OR = [
        {
          title: {
            contains: q,
            mode: 'insensitive',
          },
        },
        {
          content: {
            contains: q,
            mode: 'insensitive',
          },
        },
      ];
    }

    const [articles, total] = await Promise.all([
      prisma.article.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: {
          createdAt: 'desc',
        },
        include: {
          author: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      }),
      prisma.article.count({ where }),
    ]);

    return {
      articles,
      total,
      page,
      pageSize,
    };
  }

  async getAuthorArticles(authorId: string, page: number, pageSize: number) {
    const skip = (page - 1) * pageSize;

    const [articles, total] = await Promise.all([
      prisma.article.findMany({
        where: {
          authorId,
          deletedAt: null,
        },
        skip,
        take: pageSize,
        orderBy: {
          createdAt: 'desc',
        },
        include: {
          author: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      }),
      prisma.article.count({
        where: {
          authorId,
          deletedAt: null,
        },
      }),
    ]);

    return {
      articles,
      total,
      page,
      pageSize,
    };
  }
}
