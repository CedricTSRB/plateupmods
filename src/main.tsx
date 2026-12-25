import React from 'react';
import ReactDOM from 'react-dom/client';
import DesktopBridge from './DesktopBridge';
import './styles.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <DesktopBridge />
  </React.StrictMode>
);
