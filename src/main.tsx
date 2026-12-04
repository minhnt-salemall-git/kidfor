import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App';
import { openDb } from './db';
import './styles.css';

registerSW({ immediate: true });
// Trang duyệt ghi âm cho người lớn: chỉ bản dev, mở bằng #duyet. Bản build bỏ hẳn nhánh này (import.meta.env.DEV = false).
if (import.meta.env.DEV && location.hash === '#duyet') {
  import('./dev/DuyetAudio').then(({ default: DuyetAudio }) => createRoot(document.getElementById('root')!).render(<DuyetAudio />));
} else {
  openDb().then(() => createRoot(document.getElementById('root')!).render(<App />));
}
if (import.meta.env.DEV) window.addEventListener('hashchange', () => location.reload());
