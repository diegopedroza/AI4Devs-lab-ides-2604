import { NextFunction, Request, Response, Router } from 'express';
import multer from 'multer';
import { createCandidate } from '../controllers/candidatesController';
import { cvUpload, InvalidFileTypeError, MAX_FILE_BYTES } from '../middleware/upload';

const router = Router();

const uploadCv = (req: Request, res: Response, next: NextFunction) => {
  cvUpload.single('cv')(req, res, (err: unknown) => {
    if (!err) return next();

    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({
          error: 'FileTooLarge',
          message: `CV file exceeds the ${Math.round(MAX_FILE_BYTES / 1024 / 1024)}MB limit`,
        });
      }
      return res.status(400).json({
        error: 'UploadError',
        message: err.message,
      });
    }

    if (
      err instanceof InvalidFileTypeError ||
      (err as { name?: string })?.name === 'InvalidFileTypeError'
    ) {
      return res.status(400).json({
        error: 'InvalidFileType',
        message: (err as Error).message,
      });
    }

    return next(err);
  });
};

router.post('/', uploadCv, createCandidate);

export default router;
