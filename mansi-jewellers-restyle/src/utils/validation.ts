import { z } from 'zod';

export const phoneSchema = z.string().regex(/^[6-9]\d{9}$/);
export const emailSchema = z.string().trim().email();
export const passwordSchema = z.string().min(8);
export const nameSchema = z.string().trim().min(2);
export const otpSchema = z.string().regex(/^\d{6}$/);

export const isValid = (schema: z.ZodType, value: string) => schema.safeParse(value).success;
