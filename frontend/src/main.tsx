import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@nvidia-elements/themes/fonts/inter.css';
import '@nvidia-elements/themes/index.css';
import '@nvidia-elements/themes/dark.css';
import '@nvidia-elements/styles/typography.css';
import '@nvidia-elements/styles/layout.css';
import './app.css';
import { App } from './App';
import { syncThemeWithSystem } from './theme';

syncThemeWithSystem();

const root = document.getElementById('root');
if (!root) throw new Error('#root element missing from index.html');
createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
