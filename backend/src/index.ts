import dotenv from 'dotenv';

dotenv.config();

import { app } from './app';

const port = Number(process.env.PORT ?? 3010);

if (require.main === module) {
  app.listen(port, () => {
    // eslint-disable-next-line no-console
    console.log(`Server is running at http://localhost:${port}`);
  });
}

export { app };
export { default as prisma } from './prisma';
