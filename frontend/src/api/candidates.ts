export type EducationEntry = {
  institution: string;
  degree: string;
  fieldOfStudy?: string;
  startDate?: string;
  endDate?: string;
};

export type ExperienceEntry = {
  company: string;
  role: string;
  description?: string;
  startDate?: string;
  endDate?: string;
};

export type CandidatePayload = {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  address?: string;
  education: EducationEntry[];
  experience: ExperienceEntry[];
  cv?: File | null;
};

export type CandidateCreatedResponse = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  cvUrlPath: string | null;
  createdAt: string;
};

export class CandidateApiError extends Error {
  status: number;
  code?: string;
  fields?: Record<string, string[]>;
  constructor(
    message: string,
    status: number,
    code?: string,
    fields?: Record<string, string[]>,
  ) {
    super(message);
    this.name = 'CandidateApiError';
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
}

const ENDPOINT = '/api/v1/candidates';

export const createCandidate = async (
  payload: CandidatePayload,
): Promise<CandidateCreatedResponse> => {
  const fd = new FormData();
  fd.append('firstName', payload.firstName);
  fd.append('lastName', payload.lastName);
  fd.append('email', payload.email);
  if (payload.phone) fd.append('phone', payload.phone);
  if (payload.address) fd.append('address', payload.address);
  fd.append('education', JSON.stringify(payload.education));
  fd.append('experience', JSON.stringify(payload.experience));
  if (payload.cv) fd.append('cv', payload.cv);

  let response: Response;
  try {
    response = await fetch(ENDPOINT, { method: 'POST', body: fd });
  } catch {
    throw new CandidateApiError(
      'No se pudo conectar con el servidor. Verifica tu conexión.',
      0,
      'NetworkError',
    );
  }

  let body: any = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  if (response.ok) {
    return body as CandidateCreatedResponse;
  }

  throw new CandidateApiError(
    body?.message ?? 'Ocurrió un error inesperado.',
    response.status,
    body?.error,
    body?.fields,
  );
};
