import { z } from 'zod';

// Password validation: 8+ chars, upper, lower, number, special
const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

export const signupSchema = z.object({
  name: z.string()
    .min(1, 'Name is required')
    .max(100, 'Name must be less than 100 characters')
    .regex(/^[a-zA-Z\s]+$/, 'Name can only contain alphabets and spaces'),
  email: z.string()
    .min(1, 'Email is required')
    .email('Invalid email format'),
  password: z.string()
    .min(1, 'Password is required')
    .regex(passwordRegex, 'Password must be at least 8 characters long and contain at least one uppercase letter, one lowercase letter, one number, and one special character'),
  role: z.enum(['AUTHOR', 'READER']).optional().default('READER'),
});

export const loginSchema = z.object({
  email: z.string()
    .min(1, 'Email is required')
    .email('Invalid email format'),
  password: z.string()
    .min(1, 'Password is required'),
});

export const createArticleSchema = z.object({
  title: z.string()
    .min(1, 'Title is required')
    .min(1, 'Title must be at least 1 character')
    .max(150, 'Title must be less than 150 characters'),
  content: z.string()
    .min(1, 'Content is required')
    .min(50, 'Content must be at least 50 characters'),
  category: z.string()
    .min(1, 'Category is required')
    .min(1, 'Category must be at least 1 character'),
  status: z.enum(['DRAFT', 'PUBLISHED']).optional().default('DRAFT'),
});

export const updateArticleSchema = z.object({
  title: z.string()
    .min(1, 'Title must be at least 1 character')
    .max(150, 'Title must be less than 150 characters')
    .optional(),
  content: z.string()
    .min(50, 'Content must be at least 50 characters')
    .optional(),
  category: z.string()
    .min(1, 'Category must be at least 1 character')
    .optional(),
  status: z.enum(['DRAFT', 'PUBLISHED']).optional(),
}).refine(data => Object.keys(data).length > 0, {
  message: 'At least one field must be provided for update',
});

export const getArticlesSchema = z.object({
  page: z.string().optional().default('1').transform(val => parseInt(val, 10)),
  pageSize: z.string().optional().default('10').transform(val => parseInt(val, 10)),
  category: z.string().optional(),
  author: z.string().optional(),
  q: z.string().optional(),
});

export const uuidSchema = z.object({
  id: z.string().uuid('Invalid UUID format'),
});

export type SignupInput = z.infer<typeof signupSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type CreateArticleInput = z.infer<typeof createArticleSchema>;
export type UpdateArticleInput = z.infer<typeof updateArticleSchema>;
export type GetArticlesInput = z.infer<typeof getArticlesSchema>;
