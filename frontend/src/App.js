import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeContextProvider } from './contexts/ThemeContext';
import { AuthProvider } from './contexts/AuthContext';
import AuthWrapper from './components/AuthWrapper';
import ModernDashboard from './components/ModernDashboard';
import Dashboard from './components/Dashboard/Dashboard';
import CloudDashboard from './components/CloudDashboard';
import IndustryOperationsDashboard from './components/IndustryOperationsDashboard';
import ErrorBoundary from './components/ErrorBoundary';
import NotificationProvider from './components/NotificationProvider';
import './styles/atharman-theme.css';

function App() {
  return (
    <ErrorBoundary>
      <NotificationProvider>
        <ThemeContextProvider>
          <AuthProvider>
            <Router>
              <div className="App">
                <Routes>
                  <Route path="/" element={<AuthWrapper />} />
                  <Route path="/dashboard" element={<AuthWrapper />} />
                  <Route path="/modern" element={<AuthWrapper />} />
                  <Route path="/legacy-dashboard" element={<Dashboard />} />
                  <Route path="/cloud" element={<CloudDashboard />} />
                  <Route path="/operations" element={<IndustryOperationsDashboard />} />
                </Routes>
              </div>
            </Router>
          </AuthProvider>
        </ThemeContextProvider>
      </NotificationProvider>
    </ErrorBoundary>
  );
}


export default App;
