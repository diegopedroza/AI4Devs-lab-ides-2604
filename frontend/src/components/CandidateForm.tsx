import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import {
  CandidateApiError,
  CandidatePayload,
  EducationEntry,
  ExperienceEntry,
  createCandidate,
} from '../api/candidates';

type Status = 'idle' | 'submitting' | 'success' | 'error';

type Props = {
  onCreated?: (id: string) => void;
  onClose?: () => void;
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_CV_BYTES = 5 * 1024 * 1024;
const ALLOWED_EXT = ['.pdf', '.docx'];

const emptyEducation = (): EducationEntry => ({
  institution: '',
  degree: '',
  fieldOfStudy: '',
  startDate: '',
  endDate: '',
});

const emptyExperience = (): ExperienceEntry => ({
  company: '',
  role: '',
  description: '',
  startDate: '',
  endDate: '',
});

const formatBytes = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const hasAllowedExtension = (name: string) =>
  ALLOWED_EXT.some((ext) => name.toLowerCase().endsWith(ext));

type FormErrors = Partial<{
  firstName: string;
  lastName: string;
  email: string;
  cv: string;
  form: string;
}>;

export const CandidateForm: React.FC<Props> = ({ onCreated, onClose }) => {
  const headingId = useId();
  const firstNameId = useId();
  const lastNameId = useId();
  const emailId = useId();
  const phoneId = useId();
  const addressId = useId();
  const cvInputId = useId();
  const submitErrorId = useId();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [education, setEducation] = useState<EducationEntry[]>([]);
  const [experience, setExperience] = useState<ExperienceEntry[]>([]);
  const [cv, setCv] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const [errors, setErrors] = useState<FormErrors>({});
  const [status, setStatus] = useState<Status>('idle');
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const firstFieldRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    firstFieldRef.current?.focus();
  }, []);

  const reset = useCallback(() => {
    setFirstName('');
    setLastName('');
    setEmail('');
    setPhone('');
    setAddress('');
    setEducation([]);
    setExperience([]);
    setCv(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    setErrors({});
  }, []);

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (!firstName.trim()) next.firstName = 'El nombre es obligatorio.';
    if (!lastName.trim()) next.lastName = 'El apellido es obligatorio.';
    if (!email.trim()) {
      next.email = 'El correo electrónico es obligatorio.';
    } else if (!EMAIL_REGEX.test(email.trim())) {
      next.email = 'El correo electrónico no tiene un formato válido.';
    }
    return next;
  };

  const handleFileSelected = (file: File | null) => {
    if (!file) {
      setCv(null);
      setErrors((prev) => ({ ...prev, cv: undefined }));
      return;
    }
    if (!hasAllowedExtension(file.name)) {
      setErrors((prev) => ({
        ...prev,
        cv: 'Solo se permiten archivos PDF o DOCX.',
      }));
      setCv(null);
      return;
    }
    if (file.size > MAX_CV_BYTES) {
      setErrors((prev) => ({
        ...prev,
        cv: `El archivo supera el límite de ${formatBytes(MAX_CV_BYTES)}.`,
      }));
      setCv(null);
      return;
    }
    setErrors((prev) => ({ ...prev, cv: undefined }));
    setCv(file);
  };

  const onDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0] ?? null;
    handleFileSelected(file);
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMessage(null);
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setStatus('idle');
      return;
    }
    setErrors({});
    setStatus('submitting');

    const educationEntries = education.filter(
      (it) => it.institution.trim() && it.degree.trim(),
    );
    const experienceEntries = experience.filter(
      (it) => it.company.trim() && it.role.trim(),
    );

    const payload: CandidatePayload = {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim(),
      phone: phone.trim() || undefined,
      address: address.trim() || undefined,
      education: educationEntries,
      experience: experienceEntries,
      cv,
    };

    try {
      const created = await createCandidate(payload);
      setStatus('success');
      setSuccessMessage(
        `Candidato ${created.firstName} ${created.lastName} añadido exitosamente.`,
      );
      reset();
      onCreated?.(created.id);
    } catch (err) {
      setStatus('error');
      if (err instanceof CandidateApiError) {
        if (err.status === 409) {
          setErrors({ email: 'Este correo ya está registrado.' });
        } else if (err.status === 400 && err.fields) {
          const next: FormErrors = {};
          if (err.fields.firstName) next.firstName = err.fields.firstName[0];
          if (err.fields.lastName) next.lastName = err.fields.lastName[0];
          if (err.fields.email) next.email = err.fields.email[0];
          next.form = err.message;
          setErrors(next);
        } else if (err.status === 0) {
          setErrors({
            form: 'Error de red. Verifica tu conexión e inténtalo de nuevo.',
          });
        } else {
          setErrors({ form: err.message });
        }
      } else {
        setErrors({ form: 'Ocurrió un error inesperado. Inténtalo de nuevo.' });
      }
    }
  };

  const isSubmitting = status === 'submitting';

  return (
    <form
      className="candidate-form"
      onSubmit={onSubmit}
      noValidate
      aria-labelledby={headingId}
      aria-describedby={errors.form ? submitErrorId : undefined}
    >
      <header className="candidate-form__header">
        <h2 id={headingId}>Añadir Candidato</h2>
        {onClose && (
          <button
            type="button"
            className="candidate-form__close"
            onClick={onClose}
            aria-label="Cerrar formulario"
          >
            ×
          </button>
        )}
      </header>

      {successMessage && (
        <div className="alert alert--success" role="status" aria-live="polite">
          {successMessage}
        </div>
      )}

      {errors.form && (
        <div
          id={submitErrorId}
          className="alert alert--error"
          role="alert"
          aria-live="assertive"
        >
          {errors.form}
        </div>
      )}

      <fieldset className="candidate-form__section">
        <legend>Información personal</legend>

        <div className="grid">
          <div className="field">
            <label htmlFor={firstNameId}>
              Nombre <span aria-hidden="true">*</span>
            </label>
            <input
              id={firstNameId}
              ref={firstFieldRef}
              type="text"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              required
              aria-required="true"
              aria-invalid={Boolean(errors.firstName)}
              aria-describedby={
                errors.firstName ? `${firstNameId}-err` : undefined
              }
              autoComplete="given-name"
            />
            {errors.firstName && (
              <p id={`${firstNameId}-err`} className="field__error" role="alert">
                {errors.firstName}
              </p>
            )}
          </div>

          <div className="field">
            <label htmlFor={lastNameId}>
              Apellido <span aria-hidden="true">*</span>
            </label>
            <input
              id={lastNameId}
              type="text"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              required
              aria-required="true"
              aria-invalid={Boolean(errors.lastName)}
              aria-describedby={
                errors.lastName ? `${lastNameId}-err` : undefined
              }
              autoComplete="family-name"
            />
            {errors.lastName && (
              <p id={`${lastNameId}-err`} className="field__error" role="alert">
                {errors.lastName}
              </p>
            )}
          </div>

          <div className="field">
            <label htmlFor={emailId}>
              Correo electrónico <span aria-hidden="true">*</span>
            </label>
            <input
              id={emailId}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              aria-required="true"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? `${emailId}-err` : undefined}
              autoComplete="email"
            />
            {errors.email && (
              <p id={`${emailId}-err`} className="field__error" role="alert">
                {errors.email}
              </p>
            )}
          </div>

          <div className="field">
            <label htmlFor={phoneId}>Teléfono</label>
            <input
              id={phoneId}
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              autoComplete="tel"
            />
          </div>

          <div className="field field--full">
            <label htmlFor={addressId}>Dirección</label>
            <textarea
              id={addressId}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              rows={2}
              autoComplete="street-address"
            />
          </div>
        </div>
      </fieldset>

      <DynamicSection
        title="Educación"
        entries={education}
        emptyText="No has añadido entradas de educación."
        addLabel="Añadir educación"
        onAdd={() => setEducation((prev) => [...prev, emptyEducation()])}
        onRemove={(i) =>
          setEducation((prev) => prev.filter((_, idx) => idx !== i))
        }
        renderEntry={(entry, i, update) => (
          <EducationFields entry={entry} update={update} index={i} />
        )}
        onChange={setEducation}
      />

      <DynamicSection
        title="Experiencia laboral"
        entries={experience}
        emptyText="No has añadido entradas de experiencia."
        addLabel="Añadir experiencia"
        onAdd={() => setExperience((prev) => [...prev, emptyExperience()])}
        onRemove={(i) =>
          setExperience((prev) => prev.filter((_, idx) => idx !== i))
        }
        renderEntry={(entry, i, update) => (
          <ExperienceFields entry={entry} update={update} index={i} />
        )}
        onChange={setExperience}
      />

      <fieldset className="candidate-form__section">
        <legend>Curriculum Vitae</legend>
        <div
          className={`dropzone${dragActive ? ' dropzone--active' : ''}`}
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={onDrop}
          onClick={() => fileInputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              fileInputRef.current?.click();
            }
          }}
          role="button"
          tabIndex={0}
          aria-describedby={errors.cv ? `${cvInputId}-err` : `${cvInputId}-hint`}
        >
          {cv ? (
            <div className="dropzone__file">
              <strong>{cv.name}</strong>
              <span className="dropzone__file-size">{formatBytes(cv.size)}</span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleFileSelected(null);
                }}
                aria-label={`Eliminar ${cv.name}`}
              >
                Quitar
              </button>
            </div>
          ) : (
            <p>
              <strong>Haz clic o arrastra el CV aquí</strong>
              <br />
              <small id={`${cvInputId}-hint`}>
                Solo PDF o DOCX, máximo 5MB
              </small>
            </p>
          )}
          <input
            ref={fileInputRef}
            id={cvInputId}
            type="file"
            accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            onChange={(e) => handleFileSelected(e.target.files?.[0] ?? null)}
            className="visually-hidden"
            aria-label="Cargar CV (PDF o DOCX)"
          />
        </div>
        {errors.cv && (
          <p id={`${cvInputId}-err`} className="field__error" role="alert">
            {errors.cv}
          </p>
        )}
      </fieldset>

      <div className="candidate-form__actions">
        {onClose && (
          <button type="button" onClick={onClose} disabled={isSubmitting}>
            Cancelar
          </button>
        )}
        <button
          type="submit"
          className="btn btn--primary"
          disabled={isSubmitting}
          aria-busy={isSubmitting}
        >
          {isSubmitting ? (
            <>
              <span className="spinner" aria-hidden="true" /> Guardando...
            </>
          ) : (
            'Guardar candidato'
          )}
        </button>
      </div>
    </form>
  );
};

// ----- helper components -----

type DynamicSectionProps<T> = {
  title: string;
  entries: T[];
  emptyText: string;
  addLabel: string;
  onAdd: () => void;
  onRemove: (index: number) => void;
  onChange: React.Dispatch<React.SetStateAction<T[]>>;
  renderEntry: (entry: T, index: number, update: (next: T) => void) => React.ReactNode;
};

function DynamicSection<T>({
  title,
  entries,
  emptyText,
  addLabel,
  onAdd,
  onRemove,
  onChange,
  renderEntry,
}: DynamicSectionProps<T>) {
  const update = (index: number, next: T) =>
    onChange((prev) => prev.map((it, i) => (i === index ? next : it)));

  return (
    <fieldset className="candidate-form__section">
      <legend>{title}</legend>
      {entries.length === 0 && <p className="muted">{emptyText}</p>}
      <ul className="entry-list">
        {entries.map((entry, i) => (
          <li key={i} className="entry-item">
            {renderEntry(entry, i, (next) => update(i, next))}
            <button
              type="button"
              onClick={() => onRemove(i)}
              className="entry-item__remove"
              aria-label={`Eliminar entrada ${i + 1}`}
            >
              Eliminar
            </button>
          </li>
        ))}
      </ul>
      <button type="button" onClick={onAdd} className="btn btn--ghost">
        + {addLabel}
      </button>
    </fieldset>
  );
}

const EducationFields: React.FC<{
  entry: EducationEntry;
  index: number;
  update: (next: EducationEntry) => void;
}> = ({ entry, index, update }) => {
  const baseId = useId();
  return (
    <div className="grid">
      <div className="field">
        <label htmlFor={`${baseId}-inst`}>
          Institución <span aria-hidden="true">*</span>
        </label>
        <input
          id={`${baseId}-inst`}
          type="text"
          value={entry.institution}
          onChange={(e) => update({ ...entry, institution: e.target.value })}
          aria-label={`Institución (entrada ${index + 1})`}
        />
      </div>
      <div className="field">
        <label htmlFor={`${baseId}-deg`}>
          Título <span aria-hidden="true">*</span>
        </label>
        <input
          id={`${baseId}-deg`}
          type="text"
          value={entry.degree}
          onChange={(e) => update({ ...entry, degree: e.target.value })}
          aria-label={`Título (entrada ${index + 1})`}
        />
      </div>
      <div className="field">
        <label htmlFor={`${baseId}-field`}>Área de estudio</label>
        <input
          id={`${baseId}-field`}
          type="text"
          value={entry.fieldOfStudy ?? ''}
          onChange={(e) => update({ ...entry, fieldOfStudy: e.target.value })}
        />
      </div>
      <div className="field">
        <label htmlFor={`${baseId}-start`}>Inicio</label>
        <input
          id={`${baseId}-start`}
          type="text"
          placeholder="AAAA-MM"
          value={entry.startDate ?? ''}
          onChange={(e) => update({ ...entry, startDate: e.target.value })}
        />
      </div>
      <div className="field">
        <label htmlFor={`${baseId}-end`}>Fin</label>
        <input
          id={`${baseId}-end`}
          type="text"
          placeholder="AAAA-MM"
          value={entry.endDate ?? ''}
          onChange={(e) => update({ ...entry, endDate: e.target.value })}
        />
      </div>
    </div>
  );
};

const ExperienceFields: React.FC<{
  entry: ExperienceEntry;
  index: number;
  update: (next: ExperienceEntry) => void;
}> = ({ entry, index, update }) => {
  const baseId = useId();
  return (
    <div className="grid">
      <div className="field">
        <label htmlFor={`${baseId}-co`}>
          Empresa <span aria-hidden="true">*</span>
        </label>
        <input
          id={`${baseId}-co`}
          type="text"
          value={entry.company}
          onChange={(e) => update({ ...entry, company: e.target.value })}
          aria-label={`Empresa (entrada ${index + 1})`}
        />
      </div>
      <div className="field">
        <label htmlFor={`${baseId}-role`}>
          Cargo <span aria-hidden="true">*</span>
        </label>
        <input
          id={`${baseId}-role`}
          type="text"
          value={entry.role}
          onChange={(e) => update({ ...entry, role: e.target.value })}
          aria-label={`Cargo (entrada ${index + 1})`}
        />
      </div>
      <div className="field">
        <label htmlFor={`${baseId}-start`}>Inicio</label>
        <input
          id={`${baseId}-start`}
          type="text"
          placeholder="AAAA-MM"
          value={entry.startDate ?? ''}
          onChange={(e) => update({ ...entry, startDate: e.target.value })}
        />
      </div>
      <div className="field">
        <label htmlFor={`${baseId}-end`}>Fin</label>
        <input
          id={`${baseId}-end`}
          type="text"
          placeholder="AAAA-MM o Actualidad"
          value={entry.endDate ?? ''}
          onChange={(e) => update({ ...entry, endDate: e.target.value })}
        />
      </div>
      <div className="field field--full">
        <label htmlFor={`${baseId}-desc`}>Descripción</label>
        <textarea
          id={`${baseId}-desc`}
          rows={2}
          value={entry.description ?? ''}
          onChange={(e) => update({ ...entry, description: e.target.value })}
        />
      </div>
    </div>
  );
};
