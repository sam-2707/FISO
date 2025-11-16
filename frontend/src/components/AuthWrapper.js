import React, { useState } from 'react';
import { Box, CircularProgress } from '@mui/material';
import { useAuth } from '../contexts/AuthContext';
import { useThemeMode } from '../contexts/ThemeContext';
import Login from './Login';
import Signup from './Signup';
import ModernDashboard from './ModernDashboard';

const AuthWrapper = () => {
  const { isAuthenticated, loading } = useAuth();
  const { mode } = useThemeMode();
  const [showSignup, setShowSignup] = useState(false);
  const isDark = mode === 'dark';

  if (loading) {
    return (
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: isDark ? '#000000' : '#ffffff',
        }}
      >
        <CircularProgress
          sx={{
            color: isDark ? '#ffffff' : '#000000',
          }}
        />
      </Box>
    );
  }

  if (isAuthenticated) {
    return <ModernDashboard />;
  }

  return showSignup ? (
    <Signup onSwitchToLogin={() => setShowSignup(false)} />
  ) : (
    <Login onSwitchToSignup={() => setShowSignup(true)} />
  );
};

export default AuthWrapper;