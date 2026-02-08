/**
 * App Component
 * Root component for VaR Calculator Frontend
 * Provides routing and global context if needed
 */

import React from 'react';
import Dashboard from './pages/Dashboard';
import './App.css';

/**
 * Main App Component
 * Currently renders the Dashboard as the single page
 * Can be extended with React Router for multi-page navigation
 */
const App: React.FC = () => {
  return (
    <div className="App">
      <Dashboard />
    </div>
  );
};

export default App;
