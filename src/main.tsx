import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { surveillerMisesAJour } from './etat/mise-a-jour';
import './styles.css';

createRoot(document.getElementById('racine')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

surveillerMisesAJour();
