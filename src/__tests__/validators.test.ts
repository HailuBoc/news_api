import { signupSchema, loginSchema, createArticleSchema, updateArticleSchema } from '../validators';

describe('Validation Schemas', () => {
  describe('signupSchema', () => {
    it('should validate valid signup data', () => {
      const validData = {
        name: 'John Doe',
        email: 'john@example.com',
        password: 'Password123!',
        role: 'READER',
      };
      const result = signupSchema.parse(validData);
      expect(result).toEqual(validData);
    });

    it('should reject invalid email', () => {
      const invalidData = {
        name: 'John Doe',
        email: 'invalid-email',
        password: 'Password123!',
      };
      expect(() => signupSchema.parse(invalidData)).toThrow();
    });

    it('should reject weak password', () => {
      const invalidData = {
        name: 'John Doe',
        email: 'john@example.com',
        password: 'weak',
      };
      expect(() => signupSchema.parse(invalidData)).toThrow();
    });

    it('should reject name with special characters', () => {
      const invalidData = {
        name: 'John123',
        email: 'john@example.com',
        password: 'Password123!',
      };
      expect(() => signupSchema.parse(invalidData)).toThrow();
    });
  });

  describe('loginSchema', () => {
    it('should validate valid login data', () => {
      const validData = {
        email: 'john@example.com',
        password: 'Password123!',
      };
      const result = loginSchema.parse(validData);
      expect(result).toEqual(validData);
    });

    it('should reject missing email', () => {
      const invalidData = {
        password: 'Password123!',
      };
      expect(() => loginSchema.parse(invalidData)).toThrow();
    });
  });

  describe('createArticleSchema', () => {
    it('should validate valid article data', () => {
      const validData = {
        title: 'Test Article',
        content: 'This is a test article content that is at least 50 characters long.',
        category: 'Technology',
        status: 'PUBLISHED',
      };
      const result = createArticleSchema.parse(validData);
      expect(result).toEqual(validData);
    });

    it('should reject short content', () => {
      const invalidData = {
        title: 'Test Article',
        content: 'Short',
        category: 'Technology',
      };
      expect(() => createArticleSchema.parse(invalidData)).toThrow();
    });

    it('should reject title longer than 150 characters', () => {
      const invalidData = {
        title: 'A'.repeat(151),
        content: 'This is a test article content that is at least 50 characters long.',
        category: 'Technology',
      };
      expect(() => createArticleSchema.parse(invalidData)).toThrow();
    });
  });

  describe('updateArticleSchema', () => {
    it('should validate valid update data', () => {
      const validData = {
        title: 'Updated Title',
      };
      const result = updateArticleSchema.parse(validData);
      expect(result).toEqual(validData);
    });

    it('should reject empty update data', () => {
      expect(() => updateArticleSchema.parse({})).toThrow();
    });
  });
});
