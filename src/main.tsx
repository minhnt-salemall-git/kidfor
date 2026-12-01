import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App';
import { openDb } from './db';
import './styles.css';

registerSW({ immediate: true });
openDb().then(() => createRoot(document.getElementById('root')!).render(<App />));
