import { z } from 'zod';

export const registerSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters').max(200),
  email: z.string().email('Invalid email address').max(254),
  password: z.string().min(8, 'Password must be at least 8 characters long').refine(p => Buffer.byteLength(p, 'utf8') <= 72, 'Password must be at most 72 bytes'),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email address').max(254),
  password: z.string().min(1, 'Password is required').refine(p => Buffer.byteLength(p, 'utf8') <= 72, 'Invalid password length'),
});