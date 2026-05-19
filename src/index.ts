import express from 'express';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { generalRateLimiter, authRateLimiter, articleViewRateLimiter } from './middleware/rateLimiter';
import authRoutes from './routes/authRoutes';
import articleRoutes from './routes/articleRoutes';
import dashboardRoutes from './routes/dashboardRoutes';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Security middleware
app.use(helmet());

// Body parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Apply general rate limiting to all routes
app.use(generalRateLimiter);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    Success: true,
    Message: 'Server is running',
    Object: { status: 'healthy', timestamp: new Date().toISOString() },
    Errors: null,
  });
});

// API routes
app.use('/api/auth', authRateLimiter, authRoutes);
app.use('/api/articles', articleViewRateLimiter, articleRoutes);
app.use('/api/dashboard', dashboardRoutes);

// 404 handler
app.use(notFoundHandler);

// Global error handler
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});

export default app;
