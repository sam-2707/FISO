import React, { useState } from 'react';
import {
  Box,
  Paper,
  TextField,
  Button,
  Typography,
  Alert,
  Link,
  Divider,
  IconButton,
  InputAdornment,
  Card,
  CardContent,
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  CloudOutlined,
  SecurityOutlined,
  TrendingUpOutlined,
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import { useThemeMode } from '../contexts/ThemeContext';

const Login = ({ onSwitchToSignup }) => {
  const { login, loading } = useAuth();
  const { mode } = useThemeMode();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    if (error) setError(''); // Clear error when user starts typing
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.email || !formData.password) {
      setError('Please fill in all fields');
      return;
    }

    const result = await login(formData);
    
    if (!result.success) {
      setError(result.error || 'Login failed. Please try again.');
    }
  };

  const isDark = mode === 'dark';

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: isDark ? '#000000' : '#ffffff',
        p: 2,
      }}
    >
      <Box sx={{ maxWidth: 1200, width: '100%' }}>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
            gap: 4,
            alignItems: 'center',
          }}
        >
          {/* Left Side - Branding */}
          <Box sx={{ textAlign: { xs: 'center', md: 'left' } }}>
            <Typography
              variant="h2"
              sx={{
                fontWeight: 900,
                mb: 2,
                color: isDark ? '#ffffff' : '#000000',
              }}
            >
              FISO
            </Typography>
            <Typography
              variant="h5"
              sx={{
                mb: 3,
                color: isDark ? '#cccccc' : '#666666',
                fontWeight: 300,
              }}
            >
              Intelligent Cloud Cost Optimization Platform
            </Typography>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mb: 4 }}>
              {[
                {
                  icon: <CloudOutlined />,
                  title: 'Multi-Cloud Support',
                  description: 'AWS, Azure, GCP integration',
                },
                {
                  icon: <TrendingUpOutlined />,
                  title: 'AI-Powered Insights',
                  description: 'Smart cost optimization recommendations',
                },
                {
                  icon: <SecurityOutlined />,
                  title: 'Enterprise Security',
                  description: 'Bank-grade security and compliance',
                },
              ].map((feature, index) => (
                <Card
                  key={index}
                  sx={{
                    backgroundColor: isDark ? '#1a1a1a' : '#f8f8f8',
                    border: `1px solid ${isDark ? '#333333' : '#e0e0e0'}`,
                    boxShadow: 'none',
                  }}
                >
                  <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2, p: 2 }}>
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: 40,
                        height: 40,
                        borderRadius: '50%',
                        backgroundColor: isDark ? '#ffffff' : '#000000',
                        color: isDark ? '#000000' : '#ffffff',
                      }}
                    >
                      {feature.icon}
                    </Box>
                    <Box>
                      <Typography variant="subtitle2" fontWeight="bold">
                        {feature.title}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {feature.description}
                      </Typography>
                    </Box>
                  </CardContent>
                </Card>
              ))}
            </Box>
          </Box>

          {/* Right Side - Login Form */}
          <Paper
            sx={{
              p: 4,
              backgroundColor: isDark ? '#1a1a1a' : '#f8f8f8',
              border: `1px solid ${isDark ? '#333333' : '#e0e0e0'}`,
              boxShadow: 'none',
            }}
          >
            <Typography
              variant="h4"
              sx={{
                mb: 3,
                textAlign: 'center',
                fontWeight: 700,
                color: isDark ? '#ffffff' : '#000000',
              }}
            >
              Welcome Back
            </Typography>

            {error && (
              <Alert severity="error" sx={{ mb: 3 }}>
                {error}
              </Alert>
            )}

            <form onSubmit={handleSubmit}>
              <TextField
                fullWidth
                label="Email Address"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                margin="normal"
                variant="outlined"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    backgroundColor: isDark ? '#000000' : '#ffffff',
                    '& fieldset': {
                      borderColor: isDark ? '#666666' : '#cccccc',
                    },
                  },
                }}
              />

              <TextField
                fullWidth
                label="Password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                value={formData.password}
                onChange={handleChange}
                margin="normal"
                variant="outlined"
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowPassword(!showPassword)}
                        edge="end"
                      >
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    backgroundColor: isDark ? '#000000' : '#ffffff',
                    '& fieldset': {
                      borderColor: isDark ? '#666666' : '#cccccc',
                    },
                  },
                }}
              />

              <Button
                type="submit"
                fullWidth
                variant="contained"
                disabled={loading}
                sx={{
                  mt: 3,
                  mb: 2,
                  py: 1.5,
                  fontSize: '1.1rem',
                  fontWeight: 600,
                  backgroundColor: isDark ? '#ffffff' : '#000000',
                  color: isDark ? '#000000' : '#ffffff',
                  '&:hover': {
                    backgroundColor: isDark ? '#f0f0f0' : '#333333',
                  },
                }}
              >
                {loading ? 'Signing In...' : 'Sign In'}
              </Button>

              <Divider sx={{ my: 3 }}>
                <Typography variant="body2" color="text.secondary">
                  New to FISO?
                </Typography>
              </Divider>

              <Button
                fullWidth
                variant="outlined"
                onClick={onSwitchToSignup}
                sx={{
                  py: 1.5,
                  fontSize: '1.1rem',
                  fontWeight: 600,
                  borderColor: isDark ? '#ffffff' : '#000000',
                  color: isDark ? '#ffffff' : '#000000',
                  '&:hover': {
                    borderColor: isDark ? '#f0f0f0' : '#333333',
                    backgroundColor: 'transparent',
                  },
                }}
              >
                Create Account
              </Button>
            </form>

            <Box sx={{ mt: 3, textAlign: 'center' }}>
              <Link
                href="#"
                variant="body2"
                sx={{
                  color: isDark ? '#cccccc' : '#666666',
                  textDecoration: 'none',
                  '&:hover': {
                    textDecoration: 'underline',
                  },
                }}
              >
                Forgot your password?
              </Link>
            </Box>
          </Paper>
        </Box>
      </Box>
    </Box>
  );
};

export default Login;