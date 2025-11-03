import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  LinearProgress,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Stepper,
  Step,
  StepLabel,
  Alert,
  IconButton,
  Tooltip,
  Tabs,
  Tab,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Switch,
  FormControlLabel,
  Divider,
  useTheme,
  alpha,
  Fade
} from '@mui/material';
import {
  PlayArrow as TrainIcon,
  Stop as StopIcon,
  Download as DownloadIcon,
  Upload as UploadIcon,
  Visibility as ViewIcon,
  Settings as SettingsIcon,
  TrendingUp as MetricsIcon,
  Assessment as ReportIcon,
  CloudUpload as DeployIcon,
  Psychology as AIIcon,
  DataObject as DataIcon,
  ModelTraining as ModelIcon,
  ExpandMore as ExpandMoreIcon,
  CheckCircle as CheckIcon,
  Error as ErrorIcon,
  Warning as WarningIcon,
  Info as InfoIcon,
  Speed as PerformanceIcon,
  Memory as ResourceIcon,
  Timer as TimeIcon,
  Refresh as RefreshIcon
} from '@mui/icons-material';
import { keyframes, styled } from '@mui/material/styles';

// Animations
const pulse = keyframes`
  0% { transform: scale(1); }
  50% { transform: scale(1.05); }
  100% { transform: scale(1); }
`;

const progress = keyframes`
  0% { width: 0%; }
  100% { width: 100%; }
`;

// Styled Components
const AutoMLCard = styled(Card)(({ theme }) => ({
  background: theme.palette.mode === 'dark' 
    ? `linear-gradient(135deg, ${alpha(theme.palette.primary.dark, 0.1)} 0%, ${alpha(theme.palette.secondary.dark, 0.1)} 100%)`
    : `linear-gradient(135deg, ${alpha(theme.palette.primary.light, 0.1)} 0%, ${alpha(theme.palette.secondary.light, 0.1)} 100%)`,
  backdropFilter: 'blur(10px)',
  border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
  borderRadius: 16,
  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
  '&:hover': {
    transform: 'translateY(-2px)',
    boxShadow: theme.palette.mode === 'dark' 
      ? `0 8px 32px ${alpha(theme.palette.primary.main, 0.3)}`
      : `0 8px 32px ${alpha(theme.palette.primary.main, 0.15)}`,
  }
}));

const MetricCard = styled(Card)(({ theme, status }) => {
  const getColor = () => {
    switch(status) {
      case 'excellent': return theme.palette.success.main;
      case 'good': return theme.palette.info.main;
      case 'fair': return theme.palette.warning.main;
      case 'poor': return theme.palette.error.main;
      default: return theme.palette.primary.main;
    }
  };

  return {
    background: `linear-gradient(135deg, ${alpha(getColor(), 0.1)}, ${alpha(getColor(), 0.05)})`,
    border: `1px solid ${alpha(getColor(), 0.3)}`,
    borderRadius: 12,
    transition: 'all 0.3s ease',
    '&:hover': {
      transform: 'translateY(-4px)',
      boxShadow: `0 8px 24px ${alpha(getColor(), 0.3)}`
    }
  };
});

const TrainingProgress = styled(LinearProgress)(({ theme }) => ({
  height: 8,
  borderRadius: 5,
  background: alpha(theme.palette.primary.main, 0.1),
  '& .MuiLinearProgress-bar': {
    borderRadius: 5,
    background: `linear-gradient(90deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
    animation: `${progress} 0.3s ease-out`
  }
}));

function OperationalAutoML() {
  const theme = useTheme();
  const [activeTab, setActiveTab] = useState(0);
  const [models, setModels] = useState([
    {
      id: 1,
      name: 'Cloud Cost Predictor',
      type: 'Regression',
      status: 'trained',
      accuracy: 94.2,
      lastTrained: '2 hours ago',
      dataPoints: 15420,
      features: ['CPU Usage', 'Memory', 'Storage', 'Network', 'Region'],
      deployment: 'production',
      predictions: 1247
    },
    {
      id: 2,
      name: 'Anomaly Detector',
      type: 'Classification',
      status: 'training',
      accuracy: 87.8,
      progress: 67,
      lastTrained: 'Training now',
      dataPoints: 8934,
      features: ['Response Time', 'Error Rate', 'CPU Spikes', 'Memory Usage'],
      deployment: 'staging'
    },
    {
      id: 3,
      name: 'Performance Optimizer',
      type: 'Multi-class',
      status: 'ready',
      accuracy: 91.5,
      lastTrained: '1 day ago',
      dataPoints: 23156,
      features: ['Load', 'Latency', 'Throughput', 'Resources'],
      deployment: 'inactive'
    }
  ]);

  const [selectedModel, setSelectedModel] = useState(null);
  const [trainingDialog, setTrainingDialog] = useState(false);
  const [newModelDialog, setNewModelDialog] = useState(false);
  const [autoRetraining, setAutoRetraining] = useState(true);
  const [realTimeInference, setRealTimeInference] = useState(true);

  const [trainingConfig, setTrainingConfig] = useState({
    modelName: '',
    modelType: 'regression',
    dataSource: 'current',
    epochs: 100,
    learningRate: 0.001,
    batchSize: 32,
    validationSplit: 0.2,
    features: []
  });

  const [activeStep, setActiveStep] = useState(0);
  const trainingSteps = ['Data Preparation', 'Model Configuration', 'Training', 'Validation', 'Deployment'];

  const availableFeatures = [
    'CPU Usage', 'Memory Usage', 'Disk I/O', 'Network Traffic',
    'Response Time', 'Error Rate', 'Request Count', 'Queue Length',
    'Database Connections', 'Cache Hit Rate', 'Storage Usage', 'Region'
  ];

  const [realtimeMetrics, setRealtimeMetrics] = useState({
    modelsDeployed: 3,
    predictionsToday: 15247,
    accuracy: 92.1,
    latency: 45,
    throughput: 1250,
    errorRate: 0.03
  });

  // Simulate real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      setRealtimeMetrics(prev => ({
        ...prev,
        predictionsToday: prev.predictionsToday + Math.floor(Math.random() * 5),
        latency: 40 + Math.random() * 10,
        throughput: 1200 + Math.random() * 100,
        errorRate: Math.random() * 0.1
      }));

      // Update training progress
      setModels(prev => prev.map(model => 
        model.status === 'training' 
          ? { ...model, progress: Math.min(100, (model.progress || 0) + Math.random() * 3) }
          : model
      ));
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  const handleStartTraining = (modelId) => {
    setModels(prev => prev.map(model => 
      model.id === modelId 
        ? { ...model, status: 'training', progress: 0 }
        : model
    ));
  };

  const handleStopTraining = (modelId) => {
    setModels(prev => prev.map(model => 
      model.id === modelId 
        ? { ...model, status: 'ready', progress: 0 }
        : model
    ));
  };

  const handleDeployModel = (modelId) => {
    setModels(prev => prev.map(model => 
      model.id === modelId 
        ? { ...model, deployment: 'production' }
        : model
    ));
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'trained': return 'success';
      case 'training': return 'warning';
      case 'ready': return 'info';
      case 'error': return 'error';
      default: return 'default';
    }
  };

  const getAccuracyStatus = (accuracy) => {
    if (accuracy >= 95) return 'excellent';
    if (accuracy >= 90) return 'good';
    if (accuracy >= 80) return 'fair';
    return 'poor';
  };

  const TabPanel = ({ children, value, index }) => (
    <div hidden={value !== index}>
      {value === index && <Box sx={{ mt: 3 }}>{children}</Box>}
    </div>
  );

  return (
    <Box>
      {/* Header */}
      <Fade in timeout={600}>
        <AutoMLCard sx={{ mb: 3 }}>
          <CardContent>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <AIIcon sx={{ fontSize: 40, color: 'primary.main' }} />
                <Box>
                  <Typography variant="h4" fontWeight="bold">
                    AutoML Operations Center
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Intelligent machine learning pipeline management
                  </Typography>
                </Box>
              </Box>
              <Box sx={{ display: 'flex', gap: 2 }}>
                <Button
                  variant="contained"
                  startIcon={<ModelIcon />}
                  onClick={() => setNewModelDialog(true)}
                  sx={{ borderRadius: 3 }}
                >
                  Create Model
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<UploadIcon />}
                  sx={{ borderRadius: 3 }}
                >
                  Import Data
                </Button>
              </Box>
            </Box>

            {/* Real-time Metrics */}
            <Grid container spacing={3}>
              <Grid item xs={12} sm={6} md={2}>
                <MetricCard status="good">
                  <CardContent sx={{ textAlign: 'center', py: 2 }}>
                    <ModelIcon sx={{ fontSize: 32, color: 'primary.main', mb: 1 }} />
                    <Typography variant="h5" fontWeight="bold">
                      {realtimeMetrics.modelsDeployed}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Models Deployed
                    </Typography>
                  </CardContent>
                </MetricCard>
              </Grid>
              <Grid item xs={12} sm={6} md={2}>
                <MetricCard status="excellent">
                  <CardContent sx={{ textAlign: 'center', py: 2 }}>
                    <MetricsIcon sx={{ fontSize: 32, color: 'success.main', mb: 1 }} />
                    <Typography variant="h5" fontWeight="bold">
                      {realtimeMetrics.predictionsToday.toLocaleString()}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Predictions Today
                    </Typography>
                  </CardContent>
                </MetricCard>
              </Grid>
              <Grid item xs={12} sm={6} md={2}>
                <MetricCard status={getAccuracyStatus(realtimeMetrics.accuracy)}>
                  <CardContent sx={{ textAlign: 'center', py: 2 }}>
                    <PerformanceIcon sx={{ fontSize: 32, color: 'info.main', mb: 1 }} />
                    <Typography variant="h5" fontWeight="bold">
                      {realtimeMetrics.accuracy}%
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Avg Accuracy
                    </Typography>
                  </CardContent>
                </MetricCard>
              </Grid>
              <Grid item xs={12} sm={6} md={2}>
                <MetricCard status="good">
                  <CardContent sx={{ textAlign: 'center', py: 2 }}>
                    <TimeIcon sx={{ fontSize: 32, color: 'warning.main', mb: 1 }} />
                    <Typography variant="h5" fontWeight="bold">
                      {Math.round(realtimeMetrics.latency)}ms
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Avg Latency
                    </Typography>
                  </CardContent>
                </MetricCard>
              </Grid>
              <Grid item xs={12} sm={6} md={2}>
                <MetricCard status="good">
                  <CardContent sx={{ textAlign: 'center', py: 2 }}>
                    <ResourceIcon sx={{ fontSize: 32, color: 'secondary.main', mb: 1 }} />
                    <Typography variant="h5" fontWeight="bold">
                      {Math.round(realtimeMetrics.throughput)}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Req/sec
                    </Typography>
                  </CardContent>
                </MetricCard>
              </Grid>
              <Grid item xs={12} sm={6} md={2}>
                <MetricCard status={realtimeMetrics.errorRate < 0.05 ? 'excellent' : 'fair'}>
                  <CardContent sx={{ textAlign: 'center', py: 2 }}>
                    <ErrorIcon sx={{ fontSize: 32, color: realtimeMetrics.errorRate < 0.05 ? 'success.main' : 'error.main', mb: 1 }} />
                    <Typography variant="h5" fontWeight="bold">
                      {(realtimeMetrics.errorRate * 100).toFixed(2)}%
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Error Rate
                    </Typography>
                  </CardContent>
                </MetricCard>
              </Grid>
            </Grid>
          </CardContent>
        </AutoMLCard>
      </Fade>

      {/* Tabs */}
      <Fade in timeout={800}>
        <AutoMLCard>
          <CardContent>
            <Tabs value={activeTab} onChange={(e, v) => setActiveTab(v)}>
              <Tab label="Models" icon={<ModelIcon />} />
              <Tab label="Training" icon={<TrainIcon />} />
              <Tab label="Deployment" icon={<DeployIcon />} />
              <Tab label="Monitoring" icon={<MetricsIcon />} />
              <Tab label="Settings" icon={<SettingsIcon />} />
            </Tabs>

            {/* Models Tab */}
            <TabPanel value={activeTab} index={0}>
              <Grid container spacing={3}>
                {models.map((model) => (
                  <Grid item xs={12} md={6} lg={4} key={model.id}>
                    <AutoMLCard>
                      <CardContent>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                          <Box>
                            <Typography variant="h6" fontWeight="bold" gutterBottom>
                              {model.name}
                            </Typography>
                            <Chip 
                              label={model.type} 
                              size="small" 
                              color="primary" 
                              sx={{ mr: 1 }}
                            />
                            <Chip 
                              label={model.status} 
                              size="small" 
                              color={getStatusColor(model.status)}
                            />
                          </Box>
                          <IconButton onClick={() => setSelectedModel(model)}>
                            <ViewIcon />
                          </IconButton>
                        </Box>

                        <Box sx={{ mb: 2 }}>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                            <Typography variant="body2" color="text.secondary">
                              Accuracy
                            </Typography>
                            <Typography variant="body2" fontWeight="bold">
                              {model.accuracy}%
                            </Typography>
                          </Box>
                          <LinearProgress 
                            variant="determinate" 
                            value={model.accuracy} 
                            sx={{ height: 6, borderRadius: 3 }}
                          />
                        </Box>

                        {model.status === 'training' && (
                          <Box sx={{ mb: 2 }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                              <Typography variant="body2" color="text.secondary">
                                Training Progress
                              </Typography>
                              <Typography variant="body2" fontWeight="bold">
                                {Math.round(model.progress || 0)}%
                              </Typography>
                            </Box>
                            <TrainingProgress 
                              variant="determinate" 
                              value={model.progress || 0}
                            />
                          </Box>
                        )}

                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          {model.dataPoints.toLocaleString()} data points • {model.lastTrained}
                        </Typography>

                        <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
                          {model.status === 'ready' && (
                            <Button
                              size="small"
                              startIcon={<TrainIcon />}
                              onClick={() => handleStartTraining(model.id)}
                            >
                              Train
                            </Button>
                          )}
                          {model.status === 'training' && (
                            <Button
                              size="small"
                              startIcon={<StopIcon />}
                              onClick={() => handleStopTraining(model.id)}
                            >
                              Stop
                            </Button>
                          )}
                          {model.status === 'trained' && model.deployment !== 'production' && (
                            <Button
                              size="small"
                              startIcon={<DeployIcon />}
                              onClick={() => handleDeployModel(model.id)}
                            >
                              Deploy
                            </Button>
                          )}
                          <Button size="small" startIcon={<DownloadIcon />}>
                            Export
                          </Button>
                        </Box>
                      </CardContent>
                    </AutoMLCard>
                  </Grid>
                ))}
              </Grid>
            </TabPanel>

            {/* Training Tab */}
            <TabPanel value={activeTab} index={1}>
              <Grid container spacing={3}>
                <Grid item xs={12} md={8}>
                  <AutoMLCard>
                    <CardContent>
                      <Typography variant="h6" fontWeight="bold" gutterBottom>
                        Active Training Sessions
                      </Typography>
                      
                      <TableContainer component={Paper} variant="outlined" sx={{ mt: 2 }}>
                        <Table>
                          <TableHead>
                            <TableRow>
                              <TableCell>Model</TableCell>
                              <TableCell>Progress</TableCell>
                              <TableCell>Epoch</TableCell>
                              <TableCell>Loss</TableCell>
                              <TableCell>ETA</TableCell>
                              <TableCell>Actions</TableCell>
                            </TableRow>
                          </TableHead>
                          <TableBody>
                            {models.filter(m => m.status === 'training').map((model) => (
                              <TableRow key={model.id}>
                                <TableCell>{model.name}</TableCell>
                                <TableCell>
                                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <LinearProgress 
                                      variant="determinate" 
                                      value={model.progress || 0}
                                      sx={{ flex: 1, height: 6, borderRadius: 3 }}
                                    />
                                    <Typography variant="body2">
                                      {Math.round(model.progress || 0)}%
                                    </Typography>
                                  </Box>
                                </TableCell>
                                <TableCell>67/100</TableCell>
                                <TableCell>0.0234</TableCell>
                                <TableCell>12 min</TableCell>
                                <TableCell>
                                  <IconButton size="small" onClick={() => handleStopTraining(model.id)}>
                                    <StopIcon />
                                  </IconButton>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </TableContainer>
                    </CardContent>
                  </AutoMLCard>
                </Grid>

                <Grid item xs={12} md={4}>
                  <AutoMLCard>
                    <CardContent>
                      <Typography variant="h6" fontWeight="bold" gutterBottom>
                        Training Queue
                      </Typography>
                      
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
                        <Alert severity="info" sx={{ borderRadius: 2 }}>
                          <Typography variant="body2">
                            2 models waiting in queue
                          </Typography>
                        </Alert>
                        
                        <Button
                          variant="contained"
                          fullWidth
                          startIcon={<ModelIcon />}
                          onClick={() => setNewModelDialog(true)}
                          sx={{ borderRadius: 3 }}
                        >
                          Queue New Training
                        </Button>
                        
                        <FormControlLabel
                          control={
                            <Switch
                              checked={autoRetraining}
                              onChange={(e) => setAutoRetraining(e.target.checked)}
                            />
                          }
                          label="Auto-retraining"
                        />
                        
                        <FormControlLabel
                          control={
                            <Switch
                              checked={realTimeInference}
                              onChange={(e) => setRealTimeInference(e.target.checked)}
                            />
                          }
                          label="Real-time inference"
                        />
                      </Box>
                    </CardContent>
                  </AutoMLCard>
                </Grid>
              </Grid>
            </TabPanel>

            {/* Deployment Tab */}
            <TabPanel value={activeTab} index={2}>
              <Grid container spacing={3}>
                <Grid item xs={12}>
                  <AutoMLCard>
                    <CardContent>
                      <Typography variant="h6" fontWeight="bold" gutterBottom>
                        Model Deployments
                      </Typography>
                      
                      <TableContainer component={Paper} variant="outlined" sx={{ mt: 2 }}>
                        <Table>
                          <TableHead>
                            <TableRow>
                              <TableCell>Model</TableCell>
                              <TableCell>Environment</TableCell>
                              <TableCell>Version</TableCell>
                              <TableCell>Status</TableCell>
                              <TableCell>Requests/min</TableCell>
                              <TableCell>Latency</TableCell>
                              <TableCell>Accuracy</TableCell>
                              <TableCell>Actions</TableCell>
                            </TableRow>
                          </TableHead>
                          <TableBody>
                            {models.map((model) => (
                              <TableRow key={model.id}>
                                <TableCell>
                                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <ModelIcon color="primary" />
                                    {model.name}
                                  </Box>
                                </TableCell>
                                <TableCell>
                                  <Chip 
                                    label={model.deployment} 
                                    color={model.deployment === 'production' ? 'success' : model.deployment === 'staging' ? 'warning' : 'default'}
                                    size="small"
                                  />
                                </TableCell>
                                <TableCell>v1.2.3</TableCell>
                                <TableCell>
                                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <CheckIcon sx={{ color: 'success.main', fontSize: 16 }} />
                                    Healthy
                                  </Box>
                                </TableCell>
                                <TableCell>{model.predictions || 0}</TableCell>
                                <TableCell>45ms</TableCell>
                                <TableCell>{model.accuracy}%</TableCell>
                                <TableCell>
                                  <Box sx={{ display: 'flex', gap: 1 }}>
                                    <IconButton size="small">
                                      <ViewIcon />
                                    </IconButton>
                                    <IconButton size="small">
                                      <SettingsIcon />
                                    </IconButton>
                                  </Box>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </TableContainer>
                    </CardContent>
                  </AutoMLCard>
                </Grid>
              </Grid>
            </TabPanel>

            {/* Monitoring Tab */}
            <TabPanel value={activeTab} index={3}>
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <AutoMLCard>
                    <CardContent>
                      <Typography variant="h6" fontWeight="bold" gutterBottom>
                        Performance Metrics
                      </Typography>
                      
                      <Box sx={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Typography color="text.secondary">
                          Real-time performance charts would be displayed here
                        </Typography>
                      </Box>
                    </CardContent>
                  </AutoMLCard>
                </Grid>

                <Grid item xs={12} md={6}>
                  <AutoMLCard>
                    <CardContent>
                      <Typography variant="h6" fontWeight="bold" gutterBottom>
                        Model Drift Detection
                      </Typography>
                      
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
                        <Alert severity="success" sx={{ borderRadius: 2 }}>
                          All models performing within expected parameters
                        </Alert>
                        
                        <Alert severity="warning" sx={{ borderRadius: 2 }}>
                          Cost Predictor: Slight drift detected (2.3% accuracy drop)
                        </Alert>
                        
                        <Button variant="outlined" startIcon={<RefreshIcon />}>
                          Trigger Retraining
                        </Button>
                      </Box>
                    </CardContent>
                  </AutoMLCard>
                </Grid>
              </Grid>
            </TabPanel>

            {/* Settings Tab */}
            <TabPanel value={activeTab} index={4}>
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <AutoMLCard>
                    <CardContent>
                      <Typography variant="h6" fontWeight="bold" gutterBottom>
                        AutoML Configuration
                      </Typography>
                      
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, mt: 2 }}>
                        <FormControlLabel
                          control={<Switch checked={autoRetraining} onChange={(e) => setAutoRetraining(e.target.checked)} />}
                          label="Enable automatic retraining when drift detected"
                        />
                        
                        <FormControlLabel
                          control={<Switch checked={realTimeInference} onChange={(e) => setRealTimeInference(e.target.checked)} />}
                          label="Real-time inference optimization"
                        />
                        
                        <FormControl fullWidth>
                          <InputLabel>Default Training Environment</InputLabel>
                          <Select defaultValue="gpu" label="Default Training Environment">
                            <MenuItem value="cpu">CPU</MenuItem>
                            <MenuItem value="gpu">GPU</MenuItem>
                            <MenuItem value="tpu">TPU</MenuItem>
                          </Select>
                        </FormControl>
                        
                        <TextField
                          label="Max Concurrent Training Jobs"
                          type="number"
                          defaultValue={3}
                          fullWidth
                        />
                        
                        <TextField
                          label="Model Retention Period (days)"
                          type="number"
                          defaultValue={30}
                          fullWidth
                        />
                      </Box>
                    </CardContent>
                  </AutoMLCard>
                </Grid>

                <Grid item xs={12} md={6}>
                  <AutoMLCard>
                    <CardContent>
                      <Typography variant="h6" fontWeight="bold" gutterBottom>
                        Resource Management
                      </Typography>
                      
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
                        <Box>
                          <Typography variant="body2" color="text.secondary" gutterBottom>
                            CPU Usage: 67%
                          </Typography>
                          <LinearProgress variant="determinate" value={67} sx={{ height: 8, borderRadius: 4 }} />
                        </Box>
                        
                        <Box>
                          <Typography variant="body2" color="text.secondary" gutterBottom>
                            Memory Usage: 45%
                          </Typography>
                          <LinearProgress variant="determinate" value={45} sx={{ height: 8, borderRadius: 4 }} />
                        </Box>
                        
                        <Box>
                          <Typography variant="body2" color="text.secondary" gutterBottom>
                            GPU Usage: 89%
                          </Typography>
                          <LinearProgress variant="determinate" value={89} sx={{ height: 8, borderRadius: 4 }} />
                        </Box>
                        
                        <Divider sx={{ my: 2 }} />
                        
                        <Button variant="outlined" startIcon={<ResourceIcon />}>
                          Scale Resources
                        </Button>
                      </Box>
                    </CardContent>
                  </AutoMLCard>
                </Grid>
              </Grid>
            </TabPanel>
          </CardContent>
        </AutoMLCard>
      </Fade>

      {/* New Model Dialog */}
      <Dialog 
        open={newModelDialog} 
        onClose={() => setNewModelDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>Create New AutoML Model</DialogTitle>
        <DialogContent>
          <Stepper activeStep={activeStep} sx={{ mb: 3 }}>
            {trainingSteps.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>
          
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              label="Model Name"
              value={trainingConfig.modelName}
              onChange={(e) => setTrainingConfig({...trainingConfig, modelName: e.target.value})}
              fullWidth
            />
            
            <FormControl fullWidth>
              <InputLabel>Model Type</InputLabel>
              <Select
                value={trainingConfig.modelType}
                onChange={(e) => setTrainingConfig({...trainingConfig, modelType: e.target.value})}
                label="Model Type"
              >
                <MenuItem value="regression">Regression</MenuItem>
                <MenuItem value="classification">Classification</MenuItem>
                <MenuItem value="clustering">Clustering</MenuItem>
                <MenuItem value="anomaly">Anomaly Detection</MenuItem>
              </Select>
            </FormControl>
            
            <FormControl fullWidth>
              <InputLabel>Data Source</InputLabel>
              <Select
                value={trainingConfig.dataSource}
                onChange={(e) => setTrainingConfig({...trainingConfig, dataSource: e.target.value})}
                label="Data Source"
              >
                <MenuItem value="current">Current System Data</MenuItem>
                <MenuItem value="historical">Historical Data</MenuItem>
                <MenuItem value="external">External Dataset</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setNewModelDialog(false)}>Cancel</Button>
          <Button variant="contained" disabled={!trainingConfig.modelName}>
            Create Model
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default OperationalAutoML;