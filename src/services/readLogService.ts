import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class ReadLogService {
  // Non-blocking read log creation - fire and forget
  async createReadLog(articleId: string, readerId?: string): Promise<void> {
    // Use setImmediate to make this non-blocking
    setImmediate(async () => {
      try {
        await prisma.readLog.create({
          data: {
            articleId,
            readerId,
          },
        });
      } catch (error) {
        // Log error but don't throw - this is fire and forget
        console.error('Failed to create read log:', error);
      }
    });
  }
}
