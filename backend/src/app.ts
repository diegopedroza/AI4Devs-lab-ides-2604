import express, { NextFunction, Request, Response } from 'express';
import cors from 'cors';
import path from 'path';
import candidatesRouter from './routes/candidates';

export const buildApp = () => {
  const app = express();

  app.use(cors());
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true }));

  app.get('/', (_req, res) => {
    res.send('Hola LTI!');
  });

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.use(
    '/uploads',
    express.static(path.resolve(__dirname, '..', 'uploads')),
  );

  app.use('/api/v1/candidates', candidatesRouter);

  app.use((_req, res) => {
    res.status(404).json({ error: 'NotFound', message: 'Route not found' });
  });

  // Centralized error handler — returns 500 for anything unhandled.
  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    // eslint-disable-next-line no-console
    console.error('[error]', err);
    res.status(500).json({
      error: 'InternalServerError',
      message: 'Something went wrong on the server',
    });
  });

  return app;
};

export const app = buildApp();
