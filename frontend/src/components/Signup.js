import React, { useState } from 'react';
import {
  Box,
  Paper,
  TextField,
  Button,
  Typography,
  Alert,
  Stepper,
  Step,
  StepLabel,
  FormControlLabel,
  Checkbox,
  Card,
  CardContent,
  Grid,
  Chip,
  IconButton,
  InputAdornment,
  Divider,
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  CloudOutlined,
  BusinessOutlined,
  PersonOutlined,
  CheckCircleOutlined,
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import { useThemeMode } from '../contexts/ThemeContext';

const cloudProviders = [
  {
    id: 'aws',
    name: 'Amazon Web Services (AWS)',
    logo: '☁️',
    description: 'Leading cloud platform with comprehensive services',
    popular: true,
  },
  {
    id: 'azure',
    name: 'Microsoft Azure',
    logo: '🔷',
    description: 'Enterprise-focused cloud with Microsoft integration',
    popular: true,
  },
  {
    id: 'gcp',
    name: 'Google Cloud Platform',
    logo: '🔴',
    description: 'AI/ML focused cloud with competitive pricing',
    popular: true,
  },
  {
    id: 'oracle',
    name: 'Oracle Cloud',
    logo: '🔶',
    description: 'Database and enterprise applications',
    popular: false,
  },
  {
    id: 'ibm',
    name: 'IBM Cloud',
    logo: '🔵',
    description: 'Hybrid cloud and AI solutions',
    popular: false,
  },
  {
    id: 'alibaba',
    name: 'Alibaba Cloud',
    logo: '🟠',
    description: 'Leading cloud provider in Asia',
    popular: false,
  },
];

const Signup = ({ onSwitchToLogin }) => {
  const { register, loading } = useAuth();
  const { mode } = useThemeMode();
  const [activeStep, setActiveStep] = useState(0);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    company: '',
    jobTitle: '',
    cloudProviders: [],
    monthlyBudget: '',
    agreeToTerms: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');

  const steps = ['Personal Info', 'Cloud Providers', 'Complete Setup'];
  const isDark = mode === 'dark';

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value,
    });
    if (error) setError('');
  };

  const handleCloudProviderToggle = (providerId) => {
    setFormData({
      ...formData,
      cloudProviders: formData.cloudProviders.includes(providerId)
        ? formData.cloudProviders.filter((id) => id !== providerId)
        : [...formData.cloudProviders, providerId],
    });
  };

  const validateStep = (step) => {
    switch (step) {
      case 0:
        if (!formData.firstName || !formData.lastName || !formData.email || !formData.password) {
          setError('Please fill in all required fields');
          return false;
        }
        if (formData.password !== formData.confirmPassword) {
          setError('Passwords do not match');
          return false;
        }
        if (formData.password.length < 8) {
          setError('Password must be at least 8 characters long');
          return false;
        }
        return true;
      case 1:
        if (formData.cloudProviders.length === 0) {
          setError('Please select at least one cloud provider');
          return false;
        }
        return true;
      case 2:
        if (!formData.agreeToTerms) {
          setError('Please accept the terms and conditions');
          return false;
        }
        return true;
      default:
        return true;
    }
  };

  const handleNext = () => {
    setError('');
    if (validateStep(activeStep)) {
      setActiveStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    setActiveStep((prev) => prev - 1);
    setError('');
  };

  const handleSubmit = async () => {
    setError('');
    if (!validateStep(activeStep)) return;

    const result = await register(formData);
    
    if (!result.success) {
      setError(result.error || 'Registration failed. Please try again.');
    }
  };

  const renderStepContent = () => {
    switch (activeStep) {
      case 0:
        return (
          <Box>
            <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
              Create Your Account
            </Typography>
            
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="First Name"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  required
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      backgroundColor: isDark ? '#000000' : '#ffffff',
                    },
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Last Name"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  required
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      backgroundColor: isDark ? '#000000' : '#ffffff',
                    },
                  }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Email Address"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      backgroundColor: isDark ? '#000000' : '#ffffff',
                    },
                  }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Company (Optional)"
                  name="company"
                  value={formData.company}
                  onChange={handleChange}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      backgroundColor: isDark ? '#000000' : '#ffffff',
                    },
                  }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Job Title (Optional)"
                  name="jobTitle"
                  value={formData.jobTitle}
                  onChange={handleChange}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      backgroundColor: isDark ? '#000000' : '#ffffff',
                    },
                  }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={handleChange}
                  required
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton onClick={() => setShowPassword(!showPassword)}>
                          {showPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      backgroundColor: isDark ? '#000000' : '#ffffff',
                    },
                  }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Confirm Password"
                  name="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
                          {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      backgroundColor: isDark ? '#000000' : '#ffffff',
                    },
                  }}
                />
              </Grid>
            </Grid>
          </Box>
        );

      case 1:
        return (
          <Box>
            <Typography variant="h6" sx={{ mb: 1, fontWeight: 600 }}>
              Select Your Cloud Providers
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Choose which cloud platforms you currently use or plan to use
            </Typography>

            <Grid container spacing={2}>
              {cloudProviders.map((provider) => (
                <Grid item xs={12} sm={6} key={provider.id}>
                  <Card
                    sx={{
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                      border: formData.cloudProviders.includes(provider.id)
                        ? `2px solid ${isDark ? '#ffffff' : '#000000'}`
                        : `1px solid ${isDark ? '#333333' : '#e0e0e0'}`,
                      backgroundColor: formData.cloudProviders.includes(provider.id)
                        ? isDark ? '#1a1a1a' : '#f8f8f8'
                        : isDark ? '#000000' : '#ffffff',
                      '&:hover': {
                        borderColor: isDark ? '#666666' : '#cccccc',
                      },
                    }}
                    onClick={() => handleCloudProviderToggle(provider.id)}
                  >
                    <CardContent sx={{ p: 2 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                        <Typography sx={{ fontSize: '1.5rem', mr: 2 }}>
                          {provider.logo}
                        </Typography>
                        <Box sx={{ flex: 1 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Typography variant="subtitle2" fontWeight="bold">
                              {provider.name}
                            </Typography>
                            {provider.popular && (
                              <Chip
                                label="Popular"
                                size="small"
                                sx={{
                                  height: 20,
                                  fontSize: '0.7rem',
                                  backgroundColor: isDark ? '#ffffff' : '#000000',
                                  color: isDark ? '#000000' : '#ffffff',
                                }}
                              />
                            )}
                          </Box>
                          <Typography variant="body2" color="text.secondary">
                            {provider.description}
                          </Typography>
                        </Box>
                        {formData.cloudProviders.includes(provider.id) && (
                          <CheckCircleOutlined
                            sx={{ color: isDark ? '#ffffff' : '#000000' }}
                          />
                        )}
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>

            <Box sx={{ mt: 3 }}>
              <TextField
                fullWidth
                label="Estimated Monthly Cloud Budget (USD)"
                name="monthlyBudget"
                type="number"
                value={formData.monthlyBudget}
                onChange={handleChange}
                placeholder="e.g., 5000"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    backgroundColor: isDark ? '#000000' : '#ffffff',
                  },
                }}
              />
            </Box>
          </Box>
        );

      case 2:
        return (
          <Box>
            <Typography variant="h6" sx={{ mb: 3, fontWeight: 600 }}>
              Complete Your Setup
            </Typography>

            <Card
              sx={{
                mb: 3,
                backgroundColor: isDark ? '#1a1a1a' : '#f8f8f8',
                border: `1px solid ${isDark ? '#333333' : '#e0e0e0'}`,
              }}
            >
              <CardContent>
                <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
                  Account Summary
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="body2" color="text.secondary">
                      Name: {formData.firstName} {formData.lastName}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="body2" color="text.secondary">
                      Email: {formData.email}
                    </Typography>
                  </Grid>
                  {formData.company && (
                    <Grid item xs={12} sm={6}>
                      <Typography variant="body2" color="text.secondary">
                        Company: {formData.company}
                      </Typography>
                    </Grid>
                  )}
                  <Grid item xs={12}>
                    <Typography variant="body2" color="text.secondary">
                      Cloud Providers: {formData.cloudProviders.map(id => 
                        cloudProviders.find(p => p.id === id)?.name
                      ).join(', ')}
                    </Typography>
                  </Grid>
                  {formData.monthlyBudget && (
                    <Grid item xs={12}>
                      <Typography variant="body2" color="text.secondary">
                        Monthly Budget: ${formData.monthlyBudget}
                      </Typography>
                    </Grid>
                  )}
                </Grid>
              </CardContent>
            </Card>

            <FormControlLabel
              control={
                <Checkbox
                  name="agreeToTerms"
                  checked={formData.agreeToTerms}
                  onChange={handleChange}
                  sx={{
                    color: isDark ? '#ffffff' : '#000000',
                    '&.Mui-checked': {
                      color: isDark ? '#ffffff' : '#000000',
                    },
                  }}
                />
              }
              label={
                <Typography variant="body2">
                  I agree to the Terms of Service and Privacy Policy
                </Typography>
              }
            />
          </Box>
        );

      default:
        return null;
    }
  };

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
      <Paper
        sx={{
          maxWidth: 800,
          width: '100%',
          p: 4,
          backgroundColor: isDark ? '#1a1a1a' : '#f8f8f8',
          border: `1px solid ${isDark ? '#333333' : '#e0e0e0'}`,
          boxShadow: 'none',
        }}
      >
        <Typography
          variant="h4"
          sx={{
            mb: 2,
            textAlign: 'center',
            fontWeight: 700,
            color: isDark ? '#ffffff' : '#000000',
          }}
        >
          Join FISO
        </Typography>

        <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel
                sx={{
                  '& .MuiStepLabel-label': {
                    color: isDark ? '#ffffff' : '#000000',
                  },
                  '& .MuiStepIcon-root': {
                    color: isDark ? '#666666' : '#cccccc',
                    '&.Mui-active': {
                      color: isDark ? '#ffffff' : '#000000',
                    },
                    '&.Mui-completed': {
                      color: isDark ? '#ffffff' : '#000000',
                    },
                  },
                }}
              >
                {label}
              </StepLabel>
            </Step>
          ))}
        </Stepper>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        {renderStepContent()}

        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
          <Button
            onClick={activeStep === 0 ? onSwitchToLogin : handleBack}
            variant="outlined"
            sx={{
              borderColor: isDark ? '#ffffff' : '#000000',
              color: isDark ? '#ffffff' : '#000000',
            }}
          >
            {activeStep === 0 ? 'Back to Login' : 'Back'}
          </Button>

          <Button
            onClick={activeStep === steps.length - 1 ? handleSubmit : handleNext}
            variant="contained"
            disabled={loading}
            sx={{
              backgroundColor: isDark ? '#ffffff' : '#000000',
              color: isDark ? '#000000' : '#ffffff',
              '&:hover': {
                backgroundColor: isDark ? '#f0f0f0' : '#333333',
              },
            }}
          >
            {loading
              ? 'Creating Account...'
              : activeStep === steps.length - 1
              ? 'Create Account'
              : 'Next'}
          </Button>
        </Box>
      </Paper>
    </Box>
  );
};

export default Signup;