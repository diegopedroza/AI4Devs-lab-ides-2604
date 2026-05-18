import { NextFunction, Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { Prisma } from '@prisma/client';
import prisma from '../prisma';
import { candidateInputSchema } from '../validation/candidate';

const cleanupUploadedFile = (req: Request) => {
  if (req.file?.path) {
    fs.unlink(req.file.path, () => {
      // best-effort cleanup; ignore errors
    });
  }
};

export const createCandidate = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const parsed = candidateInputSchema.safeParse(req.body);

  if (!parsed.success) {
    cleanupUploadedFile(req);
    const fieldErrors: Record<string, string[]> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path.join('.') || '_';
      (fieldErrors[key] ||= []).push(issue.message);
    }
    return res.status(400).json({
      error: 'ValidationError',
      message: 'Invalid candidate payload',
      fields: fieldErrors,
    });
  }

  const data = parsed.data;
  const cvUrlPath = req.file
    ? `/uploads/${path.basename(req.file.path)}`
    : null;

  try {
    const candidate = await prisma.candidate.create({
      data: {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phone: data.phone?.trim() || null,
        address: data.address?.trim() || null,
        education: data.education as object,
        experience: data.experience as object,
        cvUrlPath,
      },
    });

    return res.status(201).json({
      id: candidate.id,
      firstName: candidate.firstName,
      lastName: candidate.lastName,
      email: candidate.email,
      phone: candidate.phone,
      address: candidate.address,
      education: candidate.education,
      experience: candidate.experience,
      cvUrlPath: candidate.cvUrlPath,
      createdAt: candidate.createdAt,
    });
  } catch (err) {
    cleanupUploadedFile(req);

    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === 'P2002'
    ) {
      return res.status(409).json({
        error: 'EmailAlreadyExists',
        message: 'A candidate with this email is already registered',
      });
    }

    return next(err);
  }
};
