import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeContextProvider } from './contexts/ThemeContext';
import ModernDashboard from './components/ModernDashboard';
import Dashboard from './components/Dashboard/Dashboard';
import CloudDashboard from './components/CloudDashboard';
import IndustryOperationsDashboard from './components/IndustryOperationsDashboard';
<<<<<<< HEAD
import OperationsTab from './components/OperationsTab';
import ChartDebugTest from './components/ChartDebugTest';
import ChartTest from './components/ChartTest';
=======
>>>>>>> dc0a2b070ef65222c46f27ca4c5946e355643d78
import ErrorBoundary from './components/ErrorBoundary';
import NotificationProvider from './components/NotificationProvider';
import './styles/atharman-theme.css';

function App() {
  return (
    <ErrorBoundary>
      <NotificationProvider>
        <ThemeContextProvider>
          <Router>
            <div className="App">
              <Routes>
                <Route path="/" element={<ModernDashboard />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/modern" element={<ModernDashboard />} />
                <Route path="/cloud" element={<CloudDashboard />} />
<<<<<<< HEAD
                <Route path="/operations" element={<OperationsTab />} />
                <Route path="/operational" element={<CloudDashboard />} />
                <Route path="/industry" element={<IndustryOperationsDashboard />} />
                <Route path="/debug" element={<ChartDebugTest />} />
                <Route path="/test" element={<ChartTest />} />
=======
                <Route path="/operations" element={<IndustryOperationsDashboard />} />
                <Route path="/operational" element={<CloudDashboard />} />
>>>>>>> dc0a2b070ef65222c46f27ca4c5946e355643d78
              </Routes>
            </div>
          </Router>
        </ThemeContextProvider>
      </NotificationProvider>
    </ErrorBoundary>
  );
}

export default App;
