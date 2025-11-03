import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Tab,
  Tabs,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  CircularProgress,
  Chip,
  Divider,
  LinearProgress,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField
} from '@mui/material';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis
} from 'recharts';
import {
  TrendingUp,
  TrendingDown,
  Analytics,
  CloudQueue,
  PredictiveText,
  AutoGraph,
  Assessment,
  CompareArrows,
  Warning,
  CheckCircle,
  Error,
  Chat,
  Send,
  SmartToy
} from '@mui/icons-material';

const AdvancedAnalyticsDashboard = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [timeRange, setTimeRange] = useState('30d');
  const [provider, setProvider] = useState('all');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Data states
  const [realPricingData, setRealPricingData] = useState(null);
  const [marketAnalysis, setMarketAnalysis] = useState(null);
  const [mlPredictions, setMlPredictions] = useState(null);
  const [anomalies, setAnomalies] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [costForecast, setCostForecast] = useState(null);
  
  // Chatbot states
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);

  useEffect(() => {
    loadDashboardData();
  }, [timeRange, provider]);

  const loadDashboardData = async () => {
    setLoading(true);
    setError('');
    
    try {
      // Load real pricing data
      const pricingResponse = await fetch('/api/real-data/comprehensive-pricing');
      if (pricingResponse.ok) {
        const pricingData = await pricingResponse.json();
        setRealPricingData(pricingData);
      }

      // Load market analysis
      const marketResponse = await fetch('/api/real-data/market-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          timeRange,
          provider,
          requirements: { budget: 5000, usage_pattern: 'variable' }
        })
      });
      if (marketResponse.ok) {
        const marketData = await marketResponse.json();
        setMarketAnalysis(marketData);
      }

      // Load ML predictions
      const predictionResponse = await fetch('/api/ml/predict-costs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider: 'AWS',
          service: 'Compute',
          cpu_usage: 45,
          memory_usage: 60,
          storage_usage: 100
        })
      });
      if (predictionResponse.ok) {
        const predictionData = await predictionResponse.json();
        setMlPredictions(predictionData);
      }

      // Load anomalies
      const anomalyResponse = await fetch('/api/ml/detect-anomalies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify([
          { timestamp: new Date().toISOString(), cost: 120, provider: 'AWS' },
          { timestamp: new Date(Date.now() - 86400000).toISOString(), cost: 85, provider: 'AWS' }
        ])
      });
      if (anomalyResponse.ok) {
        const anomalyData = await anomalyResponse.json();
        setAnomalies(anomalyData.anomalies || []);
      }

      // Load ML recommendations
      const recResponse = await fetch('/api/ml/optimization-recommendations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cpu_usage: 25,
          memory_usage: 40,
          cost: 500,
          provider: 'AWS'
        })
      });
      if (recResponse.ok) {
        const recData = await recResponse.json();
        setRecommendations(recData.recommendations || []);
      }

      // Load cost forecast
      const forecastResponse = await fetch('/api/ml/forecast-costs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify([
          { timestamp: new Date(Date.now() - 30*86400000).toISOString(), cost: 450 },
          { timestamp: new Date(Date.now() - 20*86400000).toISOString(), cost: 520 },
          { timestamp: new Date(Date.now() - 10*86400000).toISOString(), cost: 480 },
          { timestamp: new Date().toISOString(), cost: 510 }
        ])
      });
      if (forecastResponse.ok) {
        const forecastData = await forecastResponse.json();
        setCostForecast(forecastData.forecast);
      }

    } catch (err) {
      setError(`Failed to load dashboard data: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const sendChatMessage = async () => {
    if (!chatInput.trim() || chatLoading) return;

    const userMessage = { role: 'user', content: chatInput, timestamp: new Date() };
    setChatMessages(prev => [...prev, userMessage]);
    setChatInput('');
    setChatLoading(true);

    try {
      const response = await fetch('/api/chatbot/message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: chatInput,
          user_id: 'dashboard_user',
          context: { currentView: 'analytics_dashboard' }
        })
      });

      if (response.ok) {
        const data = await response.json();
        const botMessage = {
          role: 'assistant',
          content: data.response.message,
          timestamp: new Date(),
          data: data.response.data,
          suggestions: data.response.suggestions
        };
        setChatMessages(prev => [...prev, botMessage]);
      }
    } catch (err) {
      console.error('Chat error:', err);
      const errorMessage = {
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date()
      };
      setChatMessages(prev => [...prev, errorMessage]);
    } finally {
      setChatLoading(false);
    }
  };

  const TabPanel = ({ children, value, index }) => (
    <div hidden={value !== index}>
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );

  const MetricCard = ({ title, value, change, icon: Icon, color = 'primary' }) => (
    <Card>
      <CardContent>
        <Box display="flex" alignItems="center" justifyContent="space-between">
          <Box>
            <Typography color="textSecondary" gutterBottom variant="h6">
              {title}
            </Typography>
            <Typography variant="h4" component="div">
              {value}
            </Typography>
            {change && (
              <Box display="flex" alignItems="center" mt={1}>
                {change > 0 ? <TrendingUp color="error" /> : <TrendingDown color="success" />}
                <Typography variant="body2" color={change > 0 ? 'error' : 'success'}>
                  {Math.abs(change)}%
                </Typography>
              </Box>
            )}
          </Box>
          <Icon color={color} sx={{ fontSize: 40 }} />
        </Box>
      </CardContent>
    </Card>
  );

  // Sample data for charts
  const costTrendData = [
    { month: 'Jan', aws: 1200, azure: 1100, gcp: 950, predicted: 1300 },
    { month: 'Feb', aws: 1350, azure: 1200, gcp: 1050, predicted: 1400 },
    { month: 'Mar', aws: 1180, azure: 1150, gcp: 980, predicted: 1250 },
    { month: 'Apr', aws: 1450, azure: 1300, gcp: 1150, predicted: 1500 },
    { month: 'May', aws: 1320, azure: 1250, gcp: 1080, predicted: 1380 },
    { month: 'Jun', aws: 1280, azure: 1180, gcp: 1020, predicted: 1340 }
  ];

  const providerComparisonData = [
    { name: 'AWS', cost: 1280, performance: 95, features: 98 },
    { name: 'Azure', performance: 92, features: 94, cost: 1180 },
    { name: 'GCP', cost: 1020, performance: 89, features: 88 }
  ];

  const serviceCostData = [
    { name: 'Compute', value: 45, cost: 580 },
    { name: 'Storage', value: 25, cost: 320 },
    { name: 'Network', value: 15, cost: 195 },
    { name: 'Database', value: 10, cost: 130 },
    { name: 'Analytics', value: 5, cost: 65 }
  ];

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

  return (
    <Box sx={{ flexGrow: 1, p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Advanced Analytics Dashboard
      </Typography>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {/* Controls */}
      <Box sx={{ mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item>
            <FormControl size="small">
              <InputLabel>Time Range</InputLabel>
              <Select
                value={timeRange}
                label="Time Range"
                onChange={(e) => setTimeRange(e.target.value)}
              >
                <MenuItem value="7d">Last 7 days</MenuItem>
                <MenuItem value="30d">Last 30 days</MenuItem>
                <MenuItem value="90d">Last 90 days</MenuItem>
                <MenuItem value="1y">Last year</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item>
            <FormControl size="small">
              <InputLabel>Provider</InputLabel>
              <Select
                value={provider}
                label="Provider"
                onChange={(e) => setProvider(e.target.value)}
              >
                <MenuItem value="all">All Providers</MenuItem>
                <MenuItem value="aws">AWS</MenuItem>
                <MenuItem value="azure">Azure</MenuItem>
                <MenuItem value="gcp">GCP</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item>
            <Button
              variant="contained"
              onClick={loadDashboardData}
              disabled={loading}
              startIcon={loading ? <CircularProgress size={20} /> : <Analytics />}
            >
              {loading ? 'Loading...' : 'Refresh Data'}
            </Button>
          </Grid>
        </Grid>
      </Box>

      {/* Key Metrics */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            title="Total Monthly Cost"
            value="$2,580"
            change={-8.5}
            icon={Analytics}
            color="primary"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            title="Potential Savings"
            value="$387"
            change={12.3}
            icon={TrendingDown}
            color="success"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            title="Anomalies Detected"
            value={anomalies.filter(a => a.is_anomaly).length}
            icon={Warning}
            color="warning"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <MetricCard
            title="Optimization Score"
            value="78%"
            change={5.2}
            icon={Assessment}
            color="info"
          />
        </Grid>
      </Grid>

      {/* Tabs */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs value={activeTab} onChange={(e, newValue) => setActiveTab(newValue)}>
          <Tab label="Cost Analysis" />
          <Tab label="ML Predictions" />
          <Tab label="Anomaly Detection" />
          <Tab label="Recommendations" />
          <Tab label="Real-time Data" />
        </Tabs>
      </Box>

      {/* Cost Analysis Tab */}
      <TabPanel value={activeTab} index={0}>
        <Grid container spacing={3}>
          <Grid item xs={12} lg={8}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Cost Trends & Predictions
                </Typography>
                <ResponsiveContainer width="100%" height={400}>
                  <LineChart data={costTrendData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="aws" stroke="#FF9900" strokeWidth={2} />
                    <Line type="monotone" dataKey="azure" stroke="#0078D4" strokeWidth={2} />
                    <Line type="monotone" dataKey="gcp" stroke="#4285F4" strokeWidth={2} />
                    <Line
                      type="monotone"
                      dataKey="predicted"
                      stroke="#ff7300"
                      strokeDasharray="5 5"
                      strokeWidth={2}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} lg={4}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Service Cost Breakdown
                </Typography>
                <ResponsiveContainer width="100%" height={400}>
                  <PieChart>
                    <Pie
                      data={serviceCostData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={120}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {serviceCostData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </TabPanel>

      {/* ML Predictions Tab */}
      <TabPanel value={activeTab} index={1}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Cost Prediction Results
                </Typography>
                {mlPredictions ? (
                  <Box>
                    <Typography variant="body1" gutterBottom>
                      <strong>Provider:</strong> {mlPredictions.prediction?.provider}
                    </Typography>
                    <Typography variant="body1" gutterBottom>
                      <strong>Predicted Cost:</strong> ${mlPredictions.prediction?.predicted_cost?.toFixed(2)}
                    </Typography>
                    <Typography variant="body1" gutterBottom>
                      <strong>Confidence Interval:</strong> $
                      {mlPredictions.prediction?.confidence_interval?.[0]?.toFixed(2)} - $
                      {mlPredictions.prediction?.confidence_interval?.[1]?.toFixed(2)}
                    </Typography>
                    <Typography variant="body1" gutterBottom>
                      <strong>Model Version:</strong> {mlPredictions.prediction?.model_version}
                    </Typography>
                  </Box>
                ) : (
                  <Typography>No prediction data available</Typography>
                )}
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Provider Performance Comparison
                </Typography>
                <ResponsiveContainer width="100%" height={300}>
                  <RadarChart data={providerComparisonData}>
                    <PolarGrid />
                    <PolarAngleAxis dataKey="name" />
                    <PolarRadiusAxis angle={90} domain={[0, 100]} />
                    <Radar
                      name="Performance"
                      dataKey="performance"
                      stroke="#8884d8"
                      fill="#8884d8"
                      fillOpacity={0.6}
                    />
                    <Radar
                      name="Features"
                      dataKey="features"
                      stroke="#82ca9d"
                      fill="#82ca9d"
                      fillOpacity={0.6}
                    />
                    <Legend />
                  </RadarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </TabPanel>

      {/* Anomaly Detection Tab */}
      <TabPanel value={activeTab} index={2}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Cost Anomalies
            </Typography>
            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Timestamp</TableCell>
                    <TableCell>Metric</TableCell>
                    <TableCell align="right">Actual Value</TableCell>
                    <TableCell align="right">Expected Value</TableCell>
                    <TableCell align="right">Anomaly Score</TableCell>
                    <TableCell>Severity</TableCell>
                    <TableCell>Status</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {anomalies.map((anomaly, index) => (
                    <TableRow key={index}>
                      <TableCell>{new Date(anomaly.timestamp).toLocaleString()}</TableCell>
                      <TableCell>{anomaly.metric_name}</TableCell>
                      <TableCell align="right">${anomaly.actual_value?.toFixed(2)}</TableCell>
                      <TableCell align="right">${anomaly.expected_value?.toFixed(2)}</TableCell>
                      <TableCell align="right">{anomaly.anomaly_score?.toFixed(3)}</TableCell>
                      <TableCell>
                        <Chip
                          label={anomaly.severity}
                          color={
                            anomaly.severity === 'high' ? 'error' :
                            anomaly.severity === 'medium' ? 'warning' : 'info'
                          }
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        {anomaly.is_anomaly ? (
                          <Error color="error" />
                        ) : (
                          <CheckCircle color="success" />
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      </TabPanel>

      {/* Recommendations Tab */}
      <TabPanel value={activeTab} index={3}>
        <Grid container spacing={3}>
          {recommendations.map((rec, index) => (
            <Grid item xs={12} md={6} key={index}>
              <Card>
                <CardContent>
                  <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                    <Box flex={1}>
                      <Typography variant="h6" gutterBottom>
                        {rec.title}
                      </Typography>
                      <Typography variant="body2" color="textSecondary" paragraph>
                        {rec.description}
                      </Typography>
                      <Box display="flex" gap={1} mb={2}>
                        <Chip label={rec.category} size="small" />
                        <Chip
                          label={rec.priority}
                          size="small"
                          color={
                            rec.priority === 'High' ? 'error' :
                            rec.priority === 'Medium' ? 'warning' : 'info'
                          }
                        />
                        <Chip label={rec.implementation_effort} size="small" variant="outlined" />
                      </Box>
                    </Box>
                    <Box textAlign="right">
                      <Typography variant="h6" color="success.main">
                        ${rec.potential_savings?.toFixed(2)}
                      </Typography>
                      <Typography variant="caption" color="textSecondary">
                        potential savings
                      </Typography>
                    </Box>
                  </Box>
                  <LinearProgress
                    variant="determinate"
                    value={rec.confidence * 100}
                    sx={{ mt: 1 }}
                  />
                  <Typography variant="caption" color="textSecondary">
                    {(rec.confidence * 100).toFixed(0)}% confidence
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </TabPanel>

      {/* Real-time Data Tab */}
      <TabPanel value={activeTab} index={4}>
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Live Cloud Pricing Data
                </Typography>
                {realPricingData ? (
                  <Box>
                    <Typography variant="body2" color="textSecondary" gutterBottom>
                      Last updated: {new Date(realPricingData.timestamp).toLocaleString()}
                    </Typography>
                    {Object.entries(realPricingData.data || {}).map(([provider, items]) => (
                      <Box key={provider} mb={3}>
                        <Typography variant="h6" gutterBottom>
                          {provider.toUpperCase()}
                        </Typography>
                        <TableContainer component={Paper} sx={{ maxHeight: 300 }}>
                          <Table stickyHeader size="small">
                            <TableHead>
                              <TableRow>
                                <TableCell>Service</TableCell>
                                <TableCell>Instance Type</TableCell>
                                <TableCell>Region</TableCell>
                                <TableCell align="right">Price/Hour</TableCell>
                                <TableCell align="right">Price/Month</TableCell>
                              </TableRow>
                            </TableHead>
                            <TableBody>
                              {(items || []).slice(0, 10).map((item, index) => (
                                <TableRow key={index}>
                                  <TableCell>{item.service_name}</TableCell>
                                  <TableCell>{item.instance_type}</TableCell>
                                  <TableCell>{item.region}</TableCell>
                                  <TableCell align="right">
                                    ${item.price_per_hour?.toFixed(4)}
                                  </TableCell>
                                  <TableCell align="right">
                                    ${item.price_per_month?.toFixed(2)}
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </TableContainer>
                      </Box>
                    ))}
                  </Box>
                ) : (
                  <Typography>No real-time pricing data available</Typography>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </TabPanel>

      {/* AI Chatbot Button */}
      <Button
        variant="contained"
        color="primary"
        onClick={() => setChatOpen(true)}
        sx={{
          position: 'fixed',
          bottom: 20,
          right: 20,
          borderRadius: '50px',
          minWidth: 'auto',
          width: 60,
          height: 60
        }}
      >
        <SmartToy />
      </Button>

      {/* Chatbot Dialog */}
      <Dialog
        open={chatOpen}
        onClose={() => setChatOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          <Box display="flex" alignItems="center" gap={1}>
            <SmartToy color="primary" />
            <Typography variant="h6">AI Cost Optimization Assistant</Typography>
          </Box>
        </DialogTitle>
        <DialogContent>
          <Box sx={{ height: 400, overflowY: 'auto', mb: 2, p: 1 }}>
            {chatMessages.length === 0 && (
              <Alert severity="info">
                Hi! I'm your AI assistant. Ask me about cost optimization, predictions, or any cloud questions!
              </Alert>
            )}
            {chatMessages.map((message, index) => (
              <Box
                key={index}
                sx={{
                  mb: 2,
                  p: 2,
                  borderRadius: 2,
                  bgcolor: message.role === 'user' ? 'primary.light' : 'grey.100',
                  color: message.role === 'user' ? 'white' : 'text.primary',
                  alignSelf: message.role === 'user' ? 'flex-end' : 'flex-start',
                  maxWidth: '80%',
                  ml: message.role === 'user' ? 'auto' : 0
                }}
              >
                <Typography variant="body1">{message.content}</Typography>
                {message.suggestions && (
                  <Box mt={1}>
                    {message.suggestions.map((suggestion, idx) => (
                      <Chip
                        key={idx}
                        label={suggestion}
                        size="small"
                        variant="outlined"
                        sx={{ mr: 1, mb: 1 }}
                        onClick={() => setChatInput(suggestion)}
                      />
                    ))}
                  </Box>
                )}
              </Box>
            ))}
            {chatLoading && (
              <Box display="flex" alignItems="center" gap={1}>
                <CircularProgress size={20} />
                <Typography variant="body2">AI is thinking...</Typography>
              </Box>
            )}
          </Box>
          <Box display="flex" gap={1}>
            <TextField
              fullWidth
              variant="outlined"
              placeholder="Ask about cost optimization..."
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && sendChatMessage()}
              disabled={chatLoading}
            />
            <Button
              variant="contained"
              onClick={sendChatMessage}
              disabled={chatLoading || !chatInput.trim()}
              sx={{ minWidth: 'auto' }}
            >
              <Send />
            </Button>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setChatOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AdvancedAnalyticsDashboard;