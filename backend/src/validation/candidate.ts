import { z } from 'zod';

const emptyToUndefined = (value: unknown) =>
  typeof value === 'string' && value.trim() === '' ? undefined : value;

const optionalString = (max: number) =>
  z.preprocess(emptyToUndefined, z.string().trim().max(max).optional());

const educationItemSchema = z.object({
  institution: z.string().trim().min(1).max(200),
  degree: z.string().trim().min(1).max(200),
  fieldOfStudy: optionalString(200),
  startDate: optionalString(20),
  endDate: optionalString(20),
});

const experienceItemSchema = z.object({
  company: z.string().trim().min(1).max(200),
  role: z.string().trim().min(1).max(200),
  description: optionalString(2000),
  startDate: optionalString(20),
  endDate: optionalString(20),
});

// Education / experience may arrive as JSON strings (multipart) or already parsed arrays.
const jsonArrayPreprocess = (value: unknown) => {
  if (Array.isArray(value)) return value;
  if (typeof value !== 'string') return value;
  const trimmedValue = value.trim();
  if (trimmedValue === '') return [];
  try {
    return JSON.parse(trimmedValue);
  } catch {
    return value;
  }
};

export const candidateInputSchema = z.object({
  firstName: z.string().trim().min(1).max(100),
  lastName: z.string().trim().min(1).max(100),
  email: z.string().trim().toLowerCase().email().max(254),
  phone: optionalString(40),
  address: optionalString(1000),
  education: z
    .preprocess(jsonArrayPreprocess, z.array(educationItemSchema).max(20))
    .default([]),
  experience: z
    .preprocess(jsonArrayPreprocess, z.array(experienceItemSchema).max(20))
    .default([]),
});

export type CandidateInput = z.infer<typeof candidateInputSchema>;
