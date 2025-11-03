import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  MenuItem,
  Button,
  Grid,
  Chip,
  Alert,
  LinearProgress,
  Divider,
  FormControl,
  InputLabel,
  Select,
  FormGroup,
  FormControlLabel,
  Checkbox,
  Slider,
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  CircularProgress
} from '@mui/material';
import {
  CloudQueue as CloudIcon,
  Analytics as AnalyticsIcon,
  Notifications as NotificationsIcon,
  AttachMoney as BudgetIcon,
  Speed as PerformanceIcon,
  Security as SecurityIcon,
  Storage as StorageIcon,
  NetworkCheck as NetworkIcon
} from '@mui/icons-material';

const OperationsTab = () => {
  const [formData, setFormData] = useState({
    // Traffic Requirements
    expectedTraffic: {
      daily: 10000,
      peak: 50000,
      regions: ['us-east-1'],
      growth: 20
    },
    // Budget Constraints
    budget: {
      monthly: 1000,
      priority: 'cost-optimized',
      currency: 'USD'
    },
    // System Requirements
    systemSpecs: {
      cpu: 4,
      memory: 16,
      storage: 100,
      storageType: 'ssd',
      bandwidth: 1000
    },
    // Notification Preferences
    notifications: {
      budgetAlerts: true,
      performanceAlerts: true,
      securityAlerts: true,
      emailFrequency: 'daily',
      thresholds: {
        cost: 80,
        performance: 95,
        uptime: 99.9
      }
    },
    // Compliance & Security
    compliance: {
      requirements: [],
      dataResidency: 'us',
      encryption: true,
      backup: 'daily'
    }
  });

  const [recommendations, setRecommendations] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const regions = [
    { value: 'us-east-1', label: 'US East (N. Virginia)' },
    { value: 'us-west-2', label: 'US West (Oregon)' },
    { value: 'eu-west-1', label: 'Europe (Ireland)' },
    { value: 'ap-southeast-1', label: 'Asia Pacific (Singapore)' },
    { value: 'ap-northeast-1', label: 'Asia Pacific (Tokyo)' }
  ];

  const complianceOptions = [
    'GDPR', 'HIPAA', 'PCI-DSS', 'SOC 2', 'ISO 27001', 'FedRAMP'
  ];

  const handleInputChange = (section, field, value) => {
    setFormData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };

  const generateRecommendations = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch('/api/operations/recommend', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      });

      if (!response.ok) {
        throw new Error('Failed to generate recommendations');
      }

      const data = await response.json();
      setRecommendations(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const RecommendationCard = ({ provider, recommendation }) => (
    <Card sx={{ mb: 2, border: recommendation.rank === 1 ? '2px solid #4caf50' : '1px solid #e0e0e0' }}>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h6" component="div">
            {provider.toUpperCase()}
            {recommendation.rank === 1 && (
              <Chip label="RECOMMENDED" color="success" size="small" sx={{ ml: 1 }} />
            )}
          </Typography>
          <Typography variant="h4" color="primary">
            ${recommendation.estimatedCost}/month
          </Typography>
        </Box>
        
        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" gutterBottom>Performance Score</Typography>
            <LinearProgress 
              variant="determinate" 
              value={recommendation.performanceScore} 
              color="primary"
              sx={{ height: 8, borderRadius: 4 }}
            />
            <Typography variant="caption">{recommendation.performanceScore}%</Typography>
          </Grid>
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" gutterBottom>Cost Efficiency</Typography>
            <LinearProgress 
              variant="determinate" 
              value={recommendation.costEfficiency} 
              color="success"
              sx={{ height: 8, borderRadius: 4 }}
            />
            <Typography variant="caption">{recommendation.costEfficiency}%</Typography>
          </Grid>
        </Grid>

        <Box mt={2}>
          <Typography variant="subtitle2" gutterBottom>Recommended Configuration</Typography>
          <List dense>
            {recommendation.configuration.map((config, index) => (
              <ListItem key={index}>
                <ListItemText 
                  primary={config.service}
                  secondary={`${config.specs} - $${config.cost}/month`}
                />
              </ListItem>
            ))}
          </List>
        </Box>

        <Box mt={2}>
          <Typography variant="subtitle2" gutterBottom>Key Benefits</Typography>
          {recommendation.benefits.map((benefit, index) => (
            <Chip key={index} label={benefit} size="small" sx={{ mr: 1, mb: 1 }} />
          ))}
        </Box>

        {recommendation.warnings && recommendation.warnings.length > 0 && (
          <Alert severity="warning" sx={{ mt: 2 }}>
            <Typography variant="subtitle2">Considerations:</Typography>
            <ul>
              {recommendation.warnings.map((warning, index) => (
                <li key={index}>{warning}</li>
              ))}
            </ul>
          </Alert>
        )}
      </CardContent>
    </Card>
  );

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Operations Center
      </Typography>
      <Typography variant="subtitle1" color="text.secondary" paragraph>
        Configure your requirements and get AI-powered cloud provider recommendations
      </Typography>

      <Grid container spacing={3}>
        {/* Requirements Input Section */}
        <Grid item xs={12} lg={8}>
          {/* Traffic Requirements */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Box display="flex" alignItems="center" mb={2}>
                <AnalyticsIcon sx={{ mr: 1 }} />
                <Typography variant="h6">Traffic Requirements</Typography>
              </Box>
              
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Daily Requests"
                    type="number"
                    value={formData.expectedTraffic.daily}
                    onChange={(e) => handleInputChange('expectedTraffic', 'daily', parseInt(e.target.value))}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Peak Requests"
                    type="number"
                    value={formData.expectedTraffic.peak}
                    onChange={(e) => handleInputChange('expectedTraffic', 'peak', parseInt(e.target.value))}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth>
                    <InputLabel>Primary Regions</InputLabel>
                    <Select
                      multiple
                      value={formData.expectedTraffic.regions}
                      onChange={(e) => handleInputChange('expectedTraffic', 'regions', e.target.value)}
                      renderValue={(selected) => (
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                          {selected.map((value) => (
                            <Chip key={value} label={regions.find(r => r.value === value)?.label} />
                          ))}
                        </Box>
                      )}
                    >
                      {regions.map((region) => (
                        <MenuItem key={region.value} value={region.value}>
                          {region.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography gutterBottom>Expected Growth (%)</Typography>
                  <Slider
                    value={formData.expectedTraffic.growth}
                    onChange={(e, value) => handleInputChange('expectedTraffic', 'growth', value)}
                    valueLabelDisplay="auto"
                    min={0}
                    max={200}
                    marks={[
                      { value: 0, label: '0%' },
                      { value: 50, label: '50%' },
                      { value: 100, label: '100%' },
                      { value: 200, label: '200%' }
                    ]}
                  />
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          {/* Budget Configuration */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Box display="flex" alignItems="center" mb={2}>
                <BudgetIcon sx={{ mr: 1 }} />
                <Typography variant="h6">Budget & Priorities</Typography>
              </Box>
              
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Monthly Budget"
                    type="number"
                    value={formData.budget.monthly}
                    onChange={(e) => handleInputChange('budget', 'monthly', parseInt(e.target.value))}
                    InputProps={{
                      startAdornment: <Typography>$</Typography>
                    }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth>
                    <InputLabel>Priority</InputLabel>
                    <Select
                      value={formData.budget.priority}
                      onChange={(e) => handleInputChange('budget', 'priority', e.target.value)}
                    >
                      <MenuItem value="cost-optimized">Cost Optimized</MenuItem>
                      <MenuItem value="performance">Performance First</MenuItem>
                      <MenuItem value="balanced">Balanced</MenuItem>
                      <MenuItem value="reliability">Reliability First</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          {/* System Specifications */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Box display="flex" alignItems="center" mb={2}>
                <PerformanceIcon sx={{ mr: 1 }} />
                <Typography variant="h6">System Specifications</Typography>
              </Box>
              
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6} md={3}>
                  <Typography gutterBottom>CPU Cores</Typography>
                  <Slider
                    value={formData.systemSpecs.cpu}
                    onChange={(e, value) => handleInputChange('systemSpecs', 'cpu', value)}
                    valueLabelDisplay="auto"
                    min={1}
                    max={64}
                    marks={[
                      { value: 1, label: '1' },
                      { value: 16, label: '16' },
                      { value: 32, label: '32' },
                      { value: 64, label: '64' }
                    ]}
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <Typography gutterBottom>Memory (GB)</Typography>
                  <Slider
                    value={formData.systemSpecs.memory}
                    onChange={(e, value) => handleInputChange('systemSpecs', 'memory', value)}
                    valueLabelDisplay="auto"
                    min={1}
                    max={256}
                    marks={[
                      { value: 1, label: '1GB' },
                      { value: 64, label: '64GB' },
                      { value: 128, label: '128GB' },
                      { value: 256, label: '256GB' }
                    ]}
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <Typography gutterBottom>Storage (GB)</Typography>
                  <Slider
                    value={formData.systemSpecs.storage}
                    onChange={(e, value) => handleInputChange('systemSpecs', 'storage', value)}
                    valueLabelDisplay="auto"
                    min={10}
                    max={2000}
                    marks={[
                      { value: 10, label: '10GB' },
                      { value: 500, label: '500GB' },
                      { value: 1000, label: '1TB' },
                      { value: 2000, label: '2TB' }
                    ]}
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <FormControl fullWidth>
                    <InputLabel>Storage Type</InputLabel>
                    <Select
                      value={formData.systemSpecs.storageType}
                      onChange={(e) => handleInputChange('systemSpecs', 'storageType', e.target.value)}
                    >
                      <MenuItem value="hdd">HDD (Standard)</MenuItem>
                      <MenuItem value="ssd">SSD (General Purpose)</MenuItem>
                      <MenuItem value="nvme">NVMe (High Performance)</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          {/* Notifications */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Box display="flex" alignItems="center" mb={2}>
                <NotificationsIcon sx={{ mr: 1 }} />
                <Typography variant="h6">Notification Settings</Typography>
              </Box>
              
              <FormGroup>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={formData.notifications.budgetAlerts}
                      onChange={(e) => handleInputChange('notifications', 'budgetAlerts', e.target.checked)}
                    />
                  }
                  label="Budget Alerts"
                />
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={formData.notifications.performanceAlerts}
                      onChange={(e) => handleInputChange('notifications', 'performanceAlerts', e.target.checked)}
                    />
                  }
                  label="Performance Alerts"
                />
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={formData.notifications.securityAlerts}
                      onChange={(e) => handleInputChange('notifications', 'securityAlerts', e.target.checked)}
                    />
                  }
                  label="Security Alerts"
                />
              </FormGroup>

              <Grid container spacing={2} sx={{ mt: 2 }}>
                <Grid item xs={12} sm={4}>
                  <Typography gutterBottom>Budget Alert (%)</Typography>
                  <Slider
                    value={formData.notifications.thresholds.cost}
                    onChange={(e, value) => handleInputChange('notifications', 'thresholds', {...formData.notifications.thresholds, cost: value})}
                    valueLabelDisplay="auto"
                    min={50}
                    max={100}
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Typography gutterBottom>Performance Alert (%)</Typography>
                  <Slider
                    value={formData.notifications.thresholds.performance}
                    onChange={(e, value) => handleInputChange('notifications', 'thresholds', {...formData.notifications.thresholds, performance: value})}
                    valueLabelDisplay="auto"
                    min={70}
                    max={100}
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Typography gutterBottom>Uptime Alert (%)</Typography>
                  <Slider
                    value={formData.notifications.thresholds.uptime}
                    onChange={(e, value) => handleInputChange('notifications', 'thresholds', {...formData.notifications.thresholds, uptime: value})}
                    valueLabelDisplay="auto"
                    min={95}
                    max={100}
                    step={0.1}
                  />
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          <Button
            variant="contained"
            size="large"
            onClick={generateRecommendations}
            disabled={loading}
            startIcon={loading ? <CircularProgress size={20} /> : <CloudIcon />}
            sx={{ mb: 3 }}
          >
            {loading ? 'Analyzing Requirements...' : 'Get AI Recommendations'}
          </Button>
        </Grid>

        {/* Recommendations Section */}
        <Grid item xs={12} lg={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                AI Recommendations
              </Typography>
              
              {error && (
                <Alert severity="error" sx={{ mb: 2 }}>
                  {error}
                </Alert>
              )}
              
              {loading && (
                <Box display="flex" justifyContent="center" p={3}>
                  <CircularProgress />
                </Box>
              )}
              
              {recommendations && (
                <Box>
                  {Object.entries(recommendations.providers).map(([provider, recommendation]) => (
                    <RecommendationCard 
                      key={provider}
                      provider={provider}
                      recommendation={recommendation}
                    />
                  ))}
                  
                  <Divider sx={{ my: 2 }} />
                  
                  <Typography variant="subtitle2" gutterBottom>
                    Analysis Summary
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {recommendations.summary}
                  </Typography>
                </Box>
              )}
              
              {!recommendations && !loading && (
                <Typography color="text.secondary" align="center" sx={{ p: 3 }}>
                  Configure your requirements and click "Get AI Recommendations" to see personalized cloud provider suggestions.
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default OperationsTab;