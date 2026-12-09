/**
 * GİRİŞ NOKTASI — React uygulamasını index.html içindeki #root elemanına yerleştirir.
 */
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(<App />);
