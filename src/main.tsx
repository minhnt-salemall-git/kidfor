import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App';
import { openDb } from './db';
import { isRecording, stopRec } from './rec/recorder';
import './styles.css';

// Có bản mới thì tải lại trang, trừ khi đang ghi hình: bản mới sẽ dùng ở lần mở sau. Vừa dừng ghi thì chờ lưu xong đoạn cuối (stopRec).
registerSW({ immediate: true, onNeedReload: () => { if (!isRecording()) stopRec().then(() => { if (!isRecording()) location.reload(); }); } });
// Trang duyệt ghi âm cho người lớn: chỉ bản dev, mở bằng #duyet. Bản build bỏ hẳn nhánh này (import.meta.env.DEV = false).
if (import.meta.env.DEV && location.hash === '#duyet') {
  import('./dev/DuyetAudio').then(({ default: DuyetAudio }) => createRoot(document.getElementById('root')!).render(<DuyetAudio />));
} else {
  openDb().then(() => createRoot(document.getElementById('root')!).render(<App />));
}
if (import.meta.env.DEV) window.addEventListener('hashchange', () => location.reload());
