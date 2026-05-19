import { PrismaClient } from '@prisma/client';
import Queue from 'bull';
import Redis from 'ioredis';

const prisma = new PrismaClient();

// Create Redis connection for Bull queue
const redisConfig = {
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  password: process.env.REDIS_PASSWORD || undefined,
};

let redis: Redis | null = null;
let analyticsQueue: Queue | null = null;

// Only initialize Redis and queue if REDIS_HOST is set
if (process.env.REDIS_HOST) {
  try {
    redis = new Redis(redisConfig);
    
    // Create analytics aggregation queue with error handling
    analyticsQueue = new Queue('analytics-aggregation', {
      redis: redisConfig,
    });
    
    // Handle queue errors
    analyticsQueue.on('error', (error) => {
      console.warn('Queue error:', error.message);
    });
    
    console.log('Analytics queue initialized successfully');
  } catch (error) {
    console.warn('Redis/Queue initialization failed, analytics queue will not be available:', error);
    redis = null;
    analyticsQueue = null;
  }
} else {
  console.warn('REDIS_HOST not set, analytics queue will not be available');
}

export class AnalyticsService {
  async aggregateReadLogs(): Promise<void> {
    // Get all read logs that haven't been processed
    // For simplicity, we'll aggregate all read logs from the last day
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    yesterday.setHours(0, 0, 0, 0);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Get all read logs from yesterday
    const readLogs = await prisma.readLog.findMany({
      where: {
        readAt: {
          gte: yesterday,
          lt: today,
        },
      },
      select: {
        articleId: true,
        readAt: true,
      },
    });

    // Group by article and date
    const grouped = new Map<string, number>();

    for (const log of readLogs) {
      const dateKey = log.readAt.toISOString().split('T')[0]; // YYYY-MM-DD in GMT
      const key = `${log.articleId}-${dateKey}`;
      grouped.set(key, (grouped.get(key) || 0) + 1);
    }

    // Update or create daily analytics entries
    for (const [key, count] of grouped.entries()) {
      const [articleId, dateStr] = key.split('-');
      const date = new Date(dateStr + 'T00:00:00.000Z'); // GMT

      await prisma.dailyAnalytics.upsert({
        where: {
          articleId_date: {
            articleId,
            date,
          },
        },
        update: {
          viewCount: {
            increment: count,
          },
        },
        create: {
          articleId,
          date,
          viewCount: count,
        },
      });
    }
  }

  async getTotalViewsForArticle(articleId: string): Promise<number> {
    const result = await prisma.dailyAnalytics.aggregate({
      where: {
        articleId,
      },
      _sum: {
        viewCount: true,
      },
    });

    return result._sum.viewCount || 0;
  }

  async getAuthorDashboard(authorId: string, page: number, pageSize: number) {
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

    // Get total views for each article
    const articlesWithViews = await Promise.all(
      articles.map(async (article) => {
        const totalViews = await this.getTotalViewsForArticle(article.id);
        return {
          ...article,
          totalViews,
        };
      })
    );

    return {
      articles: articlesWithViews,
      total,
      page,
      pageSize,
    };
  }
}

// Process analytics aggregation job
if (analyticsQueue) {
  analyticsQueue.process(async (job) => {
    const analyticsService = new AnalyticsService();
    await analyticsService.aggregateReadLogs();
    console.log('Analytics aggregation completed');
  }).catch((error) => {
    console.warn('Failed to process analytics job:', error);
  });
}

// Schedule analytics aggregation to run daily at midnight
// Commented out due to cron-parser compatibility issue
// if (analyticsQueue) {
//   analyticsQueue.add(
//     {},
//     {
//       repeat: {
//         pattern: '0 0 * * *', // Cron pattern for daily at midnight
//       },
//     }
//   );
// }
