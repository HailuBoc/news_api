import { Request, Response } from 'express';
import { AuthService } from '../services/authService';
import { successResponse, errorResponse } from '../utils/response';

const authService = new AuthService();

export const signup = async (req: Request, res: Response): Promise<void> => {
  try {
    const user = await authService.signup(req.body);
    res.status(201).json(successResponse(user, 'User created successfully'));
  } catch (error: any) {
    if (error.message === 'User with this email already exists') {
      res.status(409).json(errorResponse(error.message, ['Email already registered']));
      return;
    }
    throw error;
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const result = await authService.login(req.body);
    res.status(200).json(successResponse(result, 'Login successful'));
  } catch (error: any) {
    if (error.message === 'Invalid email or password') {
      res.status(401).json(errorResponse(error.message, ['Check your credentials']));
      return;
    }
    throw error;
  }
};
