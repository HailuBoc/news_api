# News API

A production-ready News API built with Node.js, TypeScript, PostgreSQL, and Prisma ORM. Features include user authentication, article management, read tracking, analytics aggregation, and role-based access control.

## Features

- **User Authentication**: Secure signup and login with JWT tokens (24h expiry)
- **Role-Based Access Control (RBAC)**: Author and Reader roles with appropriate permissions
- **Article Management**: Authors can create, update, and delete their own articles
- **Soft Deletion**: Articles are soft-deleted (marked with deletedAt timestamp)
- **Public Feed**: Paginated article feed with filtering by category, author, and title keywords
- **Read Tracking**: Non-blocking read log creation for analytics
- **Analytics Engine**: Job queue (Bull + Redis) for aggregating daily view counts
- **Author Dashboard**: Authors can view their articles with total view counts
- **Rate Limiting**: Prevents API abuse and view count spam
- **Input Validation**: Centralized Zod validation schemas
- **Error Handling**: Standardized error responses without stack trace leaks

## Tech Stack

- **Runtime**: Node.js
- **Language**: TypeScript
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Authentication**: JWT (jsonwebtoken)
- **Password Hashing**: bcrypt
- **Job Queue**: Bull (Redis-backed)
- **Validation**: Zod
- **Testing**: Jest
- **Security**: Helmet, express-rate-limit

## Project Structure

```
news-api/
├── prisma/
│   └── schema.prisma          # Database schema
├── src/
│   ├── __tests__/             # Unit tests
│   ├── controllers/           # Request handlers
│   ├── middleware/            # Express middleware
│   ├── routes/                # API routes
│   ├── services/              # Business logic
│   ├── utils/                 # Utility functions
│   ├── validators/            # Zod validation schemas
│   └── index.ts               # Application entry point
├── .env.example               # Environment variables template
├── jest.config.js             # Jest configuration
├── package.json               # Dependencies and scripts
├── tsconfig.json              # TypeScript configuration
└── README.md                  # This file
```

## Prerequisites

- Node.js (v18 or higher)
- PostgreSQL (v14 or higher)
- Redis (v6 or higher) - for Bull job queue
- npm or yarn

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd news-api
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` with your configuration:
   ```env
   DATABASE_URL="postgresql://user:password@localhost:5432/news_api?schema=public"
   JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"
   JWT_EXPIRY="24h"
   REDIS_HOST="localhost"
   REDIS_PORT=6379
   REDIS_PASSWORD=""
   PORT=3000
   NODE_ENV="development"
   RATE_LIMIT_WINDOW_MS=900000
   RATE_LIMIT_MAX_REQUESTS=100
   ```

4. **Set up PostgreSQL database**
   ```bash
   # Create database
   createdb news_api
   ```

5. **Run Prisma migrations**
   ```bash
   npm run prisma:migrate
   ```

6. **Generate Prisma client**
   ```bash
   npm run prisma:generate
   ```

7. **Start Redis server**
   ```bash
   # On Windows
   redis-server
   
   # On macOS/Linux
   sudo systemctl start redis
   # or
   redis-server
   ```

## Running the Application

### Development Mode
```bash
npm run dev
```

### Production Mode
```bash
npm run build
npm start
```

The API will be available at `http://localhost:3000`

## API Endpoints

### Authentication

#### Signup
```http
POST /api/auth/signup
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "Password123!",
  "role": "AUTHOR" | "READER"
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "Password123!"
}
```

### Articles

#### Get All Articles (Public Feed)
```http
GET /api/articles?page=1&pageSize=10&category=Technology&author=John&q=keyword
```

Query Parameters:
- `page`: Page number (default: 1)
- `pageSize`: Items per page (default: 10)
- `category`: Filter by category
- `author`: Filter by author name (partial match)
- `q`: Search in title and content

#### Get Single Article
```http
GET /api/articles/:id
```

#### Create Article (Author Only)
```http
POST /api/articles
Authorization: Bearer <jwt-token>
Content-Type: application/json

{
  "title": "Article Title",
  "content": "Article content (min 50 characters)",
  "category": "Technology",
  "status": "DRAFT" | "PUBLISHED"
}
```

#### Update Article (Author Only)
```http
PUT /api/articles/:id
Authorization: Bearer <jwt-token>
Content-Type: application/json

{
  "title": "Updated Title",
  "content": "Updated content",
  "category": "Updated Category",
  "status": "PUBLISHED"
}
```

#### Delete Article (Author Only - Soft Delete)
```http
DELETE /api/articles/:id
Authorization: Bearer <jwt-token>
```

### Dashboard

#### Get Author Dashboard (Author Only)
```http
GET /api/dashboard?page=1&pageSize=10
Authorization: Bearer <jwt-token>
```

Returns author's articles with total view counts from analytics.

### Health Check
```http
GET /health
```

## Response Format

### Base Response
```json
{
  "Success": true,
  "Message": "Success message",
  "Object": { ... },
  "Errors": null
}
```

### Paginated Response
```json
{
  "Success": true,
  "Message": "Success message",
  "Object": [ ... ],
  "PageNumber": 1,
  "PageSize": 10,
  "TotalSize": 100,
  "Errors": null
}
```

### Error Response
```json
{
  "Success": false,
  "Message": "Error message",
  "Object": null,
  "Errors": ["Error details"]
}
```

## Password Requirements

Passwords must meet the following criteria:
- Minimum 8 characters
- At least one uppercase letter
- At least one lowercase letter
- At least one number
- At least one special character (@$!%*?&)

## Rate Limiting

- **General**: 100 requests per 15 minutes per IP
- **Authentication**: 5 attempts per 15 minutes per IP
- **Article Views**: 30 views per minute per IP (skipped for authenticated users)

## Analytics Aggregation

The analytics aggregation job runs daily at midnight GMT to:
1. Aggregate ReadLog entries from the previous day
2. Sum view counts per article per day
3. Update DailyAnalytics table

## Testing

Run the test suite:
```bash
npm test
```

Run tests in watch mode:
```bash
npm run test:watch
```

Run tests with coverage:
```bash
npm test -- --coverage
```

## Database Schema

### User
- `id`: UUID (primary key)
- `name`: String (alphabets and spaces only)
- `email`: String (unique)
- `password`: String (bcrypt hashed)
- `role`: Enum (AUTHOR, READER)
- `createdAt`, `updatedAt`: DateTime

### Article
- `id`: UUID (primary key)
- `title`: String (1-150 characters)
- `content`: String (min 50 characters)
- `category`: String
- `status`: Enum (DRAFT, PUBLISHED)
- `authorId`: UUID (foreign key to User)
- `deletedAt`: DateTime (nullable, for soft delete)
- `createdAt`, `updatedAt`: DateTime

### ReadLog
- `id`: UUID (primary key)
- `articleId`: UUID (foreign key to Article)
- `readerId`: UUID (nullable, foreign key to User)
- `readAt`: DateTime

### DailyAnalytics
- `id`: UUID (primary key)
- `articleId`: UUID (foreign key to Article)
- `viewCount`: Integer
- `date`: DateTime (unique with articleId)
- `createdAt`, `updatedAt`: DateTime

## Security Features

- **JWT Authentication**: 24-hour expiry tokens with user ID and role claims
- **Password Hashing**: bcrypt with salt rounds
- **RBAC Middleware**: Role-based access control for protected routes
- **Helmet**: Security headers for Express
- **Rate Limiting**: Prevents API abuse
- **Input Validation**: Zod schemas for all inputs
- **Error Handling**: No stack trace leaks in production
- **Soft Delete**: Prevents accidental data loss

## Development Scripts

```bash
npm run dev              # Start development server with hot reload
npm run build            # Build TypeScript to JavaScript
npm start                # Start production server
npm run prisma:generate  # Generate Prisma client
npm run prisma:migrate   # Run Prisma migrations
npm run prisma:studio    # Open Prisma Studio
npm test                 # Run tests
npm run test:watch       # Run tests in watch mode
npm run lint             # Run ESLint
npm run lint:fix         # Fix ESLint errors
```

## Troubleshooting

### Prisma Client Not Generated
```bash
npm run prisma:generate
```

### Database Connection Issues
- Verify PostgreSQL is running
- Check DATABASE_URL in .env
- Ensure database exists

### Redis Connection Issues
- Verify Redis is running
- Check REDIS_HOST and REDIS_PORT in .env

### Migration Issues
```bash
npm run prisma:migrate reset
```

## License

ISC

## Contributing

This is a project for demonstration purposes. Feel free to use it as a reference for building production-ready APIs.
