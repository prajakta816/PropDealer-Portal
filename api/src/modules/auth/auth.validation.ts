import { z } from 'zod';

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email('Please enter a valid email address'),

  password: z
    .string()
    .min(1, 'password is required')
}).strict();

export const updateProfileSchema = z
  .object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100).optional(),
    email: z.string().trim().toLowerCase().email('Please provide a valid email address').optional(),
    currentPassword: z.string().min(1, 'Current password is required').optional(),
    newPassword: z.string().min(8, 'New password must be at least 8 characters').optional(),
  })
  .strict()
  .refine((data) => !data.newPassword || Boolean(data.currentPassword), {
    message: 'Current password is required to set a new password',
    path: ['currentPassword'],
  });

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;

export type loginInput = z.infer<typeof loginSchema>;