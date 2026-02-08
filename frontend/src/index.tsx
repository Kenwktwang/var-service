/**
 * Entry Point for VaR Calculator Frontend
 * Renders the React application to the DOM
 */

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

/**
 * Create root and render application
 * Uses React 18's createRoot API
 */
const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);

root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

/**
 * Hot Module Replacement (HMR) for development
 * Enables fast refresh during development
 */
if (process.env.NODE_ENV === 'development' && module.hot) {
  module.hot.accept();
}
