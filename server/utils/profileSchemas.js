import { z } from 'zod';

export const personalInfoSchema = z.object({
  fullName: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  phone: z.string().optional(),
  location: z.string().optional(),
  website: z.string().url('Invalid URL format').optional().or(z.literal('')),
  linkedin: z.string().url('Invalid URL format').optional().or(z.literal('')),
  github: z.string().optional(),
  summary: z.string().max(1000, 'Summary must not exceed 1000 characters').optional(),
});

export const experienceSchema = z.object({
  company: z.string().min(1, 'Company name is required'),
  role: z.string().min(1, 'Role title is required'),
  location: z.string().optional(),
  startDate: z.string().min(1, 'Start date is required'),
  endDate: z.string().optional(), // Nullable if current role
  isCurrent: z.boolean().default(false),
  highlights: z.array(z.string()).default([]),
});

export const projectSchema = z.object({
  title: z.string().min(1, 'Project title is required'),
  description: z.string().min(10, 'Provide a meaningful description'),
  technologies: z.array(z.string()).min(1, 'At least one tech tag is required'),
  githubUrl: z.string().url().optional().or(z.literal('')),
  liveUrl: z.string().url().optional().or(z.literal('')),
  highlights: z.array(z.string()).default([]),
});

export const skillSchema = z.object({
  category: z.string().min(1, 'Category is required (e.g., Languages, Frameworks)'),
  skills: z.array(z.string()).min(1, 'At least one skill is required'),
});