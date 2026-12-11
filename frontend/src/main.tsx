/*
 * Author: Domonick Mack
 * Date: 2026-12-11
 * Description: Frontend React application entrypoint mounting App into #root.
 */

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
