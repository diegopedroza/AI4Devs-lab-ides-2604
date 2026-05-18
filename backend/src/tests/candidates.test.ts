import path from 'path';
import fs from 'fs';
import request from 'supertest';
import { app } from '../app';
import prisma from '../prisma';
import { UPLOAD_DIR } from '../middleware/upload';

const TEST_PDF = path.join(__dirname, 'fixtures', 'sample.pdf');
const TEST_TXT = path.join(__dirname, 'fixtures', 'sample.txt');

const ensureFixtures = () => {
  const dir = path.join(__dirname, 'fixtures');
  fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(TEST_PDF)) {
    // Minimal valid PDF header — enough for multer's filter & disk write.
    fs.writeFileSync(TEST_PDF, Buffer.from('%PDF-1.4\n%test\n'));
  }
  if (!fs.existsSync(TEST_TXT)) {
    fs.writeFileSync(TEST_TXT, 'not a pdf');
  }
};

const uniqueEmail = (label: string) =>
  `${label}.${Date.now()}.${Math.random().toString(36).slice(2, 8)}@example.com`;

beforeAll(() => {
  ensureFixtures();
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe('POST /api/v1/candidates', () => {
  it('creates a candidate with valid payload and PDF CV (201)', async () => {
    const email = uniqueEmail('alice');
    const res = await request(app)
      .post('/api/v1/candidates')
      .field('firstName', 'Alice')
      .field('lastName', 'García')
      .field('email', email)
      .field('phone', '+34 600 000 000')
      .field('address', 'Calle Mayor 1, Madrid')
      .field(
        'education',
        JSON.stringify([
          { institution: 'UPM', degree: 'BSc', fieldOfStudy: 'CS' },
        ]),
      )
      .field(
        'experience',
        JSON.stringify([{ company: 'Acme', role: 'Engineer' }]),
      )
      .attach('cv', TEST_PDF);

    expect(res.status).toBe(201);
    expect(res.body.id).toMatch(/[0-9a-f-]{36}/i);
    expect(res.body.email).toBe(email);
    expect(res.body.cvUrlPath).toMatch(/^\/uploads\/.+\.pdf$/);

    // Cleanup the stored file
    const storedFile = path.join(UPLOAD_DIR, path.basename(res.body.cvUrlPath));
    if (fs.existsSync(storedFile)) fs.unlinkSync(storedFile);
    await prisma.candidate.delete({ where: { id: res.body.id } });
  });

  it('creates a candidate without CV (201)', async () => {
    const email = uniqueEmail('nocv');
    const res = await request(app)
      .post('/api/v1/candidates')
      .send({
        firstName: 'Bob',
        lastName: 'Smith',
        email,
      });

    expect(res.status).toBe(201);
    expect(res.body.cvUrlPath).toBeNull();
    await prisma.candidate.delete({ where: { id: res.body.id } });
  });

  it('returns 400 when required fields are missing', async () => {
    const res = await request(app)
      .post('/api/v1/candidates')
      .send({ firstName: '', lastName: '', email: 'not-an-email' });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('ValidationError');
    expect(res.body.fields).toHaveProperty('firstName');
    expect(res.body.fields).toHaveProperty('lastName');
    expect(res.body.fields).toHaveProperty('email');
  });

  it('returns 409 when email already exists', async () => {
    const email = uniqueEmail('dup');
    const first = await request(app)
      .post('/api/v1/candidates')
      .send({ firstName: 'Eve', lastName: 'Doe', email });
    expect(first.status).toBe(201);

    const second = await request(app)
      .post('/api/v1/candidates')
      .send({ firstName: 'Eve', lastName: 'Doe', email });

    expect(second.status).toBe(409);
    expect(second.body.error).toBe('EmailAlreadyExists');

    await prisma.candidate.delete({ where: { id: first.body.id } });
  });

  it('rejects non-pdf/docx file uploads (400)', async () => {
    const email = uniqueEmail('badfile');
    const res = await request(app)
      .post('/api/v1/candidates')
      .field('firstName', 'Carl')
      .field('lastName', 'Sagan')
      .field('email', email)
      .attach('cv', TEST_TXT);

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('InvalidFileType');
  });
});
