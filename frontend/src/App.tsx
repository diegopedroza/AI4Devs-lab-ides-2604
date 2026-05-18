import React, { useState } from 'react';
import './App.css';
import { CandidateForm } from './components/CandidateForm';
import { Modal } from './components/Modal';

function App() {
  const [open, setOpen] = useState(false);
  const [lastCreatedId, setLastCreatedId] = useState<string | null>(null);

  return (
    <div className="app">
      <header className="app__header">
        <div className="app__brand">LTI · ATS</div>
        <nav aria-label="Principal" className="app__nav">
          <a href="#dashboard" aria-current="page">
            Dashboard
          </a>
        </nav>
      </header>

      <main id="dashboard" className="app__main">
        <section className="dashboard">
          <div className="dashboard__intro">
            <h1>Dashboard del reclutador</h1>
            <p>Gestiona tu pipeline de candidatos para procesos de selección.</p>
          </div>

          <div className="dashboard__actions">
            <button
              type="button"
              className="btn btn--primary btn--lg"
              onClick={() => setOpen(true)}
            >
              + Añadir Candidato
            </button>
          </div>

          {lastCreatedId && (
            <div
              className="alert alert--info"
              role="status"
              aria-live="polite"
            >
              Último candidato añadido: <code>{lastCreatedId}</code>
            </div>
          )}
        </section>
      </main>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        labelledBy="add-candidate-title"
      >
        <CandidateForm
          onClose={() => setOpen(false)}
          onCreated={(id) => {
            setLastCreatedId(id);
            // Keep modal open so the reclutador sees the success message,
            // they can close manually after reading it.
          }}
        />
      </Modal>
    </div>
  );
}

export default App;
