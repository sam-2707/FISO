import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  LinearProgress,
  Chip,
  Avatar,
  useTheme,
  alpha,
  Fade
} from '@mui/material';
import {
  AutoGraphOutlined,
  PsychologyOutlined,
  SmartToyOutlined,
  InsightsOutlined
} from '@mui/icons-material';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell
} from 'recharts';
import { keyframes, styled } from '@mui/material/styles';

// Animations
const pulseAnimation = keyframes`
  0% { transform: scale(1); }
  50% { transform: scale(1.05); }
  100% { transform: scale(1); }
`;

// Styled Components
const AICard = styled(Card)(({ theme }) => ({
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

const PulsingAvatar = styled(Avatar)(({ theme }) => ({
  animation: `${pulseAnimation} 2s ease-in-out infinite`,
  background: `linear-gradient(45deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
}));

function EnhancedAIInsights() {
  const theme = useTheme();
  
  // Generate demo data immediately
  const generateDemoData = () => ({
    predictions: [
      { metric: 'Cost Optimization', current: 87, predicted: 92, confidence: 94 },
      { metric: 'Performance', current: 89, predicted: 91, confidence: 88 },
      { metric: 'Resource Usage', current: 76, predicted: 82, confidence: 91 },
      { metric: 'Security Score', current: 95, predicted: 97, confidence: 96 }
    ],
    trends: [
      { month: 'Jan', savings: 12, efficiency: 85, prediction: 18 },
      { month: 'Feb', savings: 15, efficiency: 87, prediction: 20 },
      { month: 'Mar', savings: 18, efficiency: 89, prediction: 22 },
      { month: 'Apr', savings: 14, efficiency: 86, prediction: 19 },
      { month: 'May', savings: 20, efficiency: 91, prediction: 25 },
      { month: 'Jun', savings: 22, efficiency: 93, prediction: 27 },
      { month: 'Jul', savings: 16, efficiency: 88, prediction: 21 },
      { month: 'Aug', savings: 24, efficiency: 95, prediction: 29 },
      { month: 'Sep', savings: 21, efficiency: 92, prediction: 26 },
      { month: 'Oct', savings: 19, efficiency: 90, prediction: 24 },
      { month: 'Nov', savings: 25, efficiency: 96, prediction: 30 },
      { month: 'Dec', savings: 28, efficiency: 98, prediction: 33 }
    ],
    recommendations: [
      {
        title: 'Optimize Compute Resources',
        impact: 'High',
        savings: '$2,400/month',
        confidence: 92,
        description: 'AI detected 23% over-provisioned compute instances'
      },
      {
        title: 'Database Performance Tuning',
        impact: 'Medium',
        savings: '$850/month',
        confidence: 88,
        description: 'Query optimization can reduce costs by 15%'
      },
      {
        title: 'Storage Tier Optimization',
        impact: 'High',
        savings: '$1,200/month',
        confidence: 95,
        description: 'Move infrequently accessed data to cheaper tiers'
      }
    ],
    anomalies: {
      detected: 8,
      resolved: 5,
      critical: 1,
      trend: [
        { hour: 0, anomalies: 2 },
        { hour: 1, anomalies: 1 },
        { hour: 2, anomalies: 0 },
        { hour: 3, anomalies: 3 },
        { hour: 4, anomalies: 1 },
        { hour: 5, anomalies: 2 },
        { hour: 6, anomalies: 4 },
        { hour: 7, anomalies: 2 },
        { hour: 8, anomalies: 1 },
        { hour: 9, anomalies: 3 },
        { hour: 10, anomalies: 2 },
        { hour: 11, anomalies: 1 }
      ]
    }
  });

  const [insights, setInsights] = useState(() => generateDemoData());
  const [loading, setLoading] = useState(false);

  // Ensure insights is never null/undefined
  const safeInsights = insights || generateDemoData();

  useEffect(() => {
    // Try to fetch real data, but always fall back to demo data
    const fetchAIInsights = async () => {
      try {
        const response = await fetch('http://localhost:8000/ai/insights');
        if (response.ok) {
          const data = await response.json();
          setInsights(data);
        }
      } catch (error) {
        console.log('Using demo data for AI Insights');
        // Keep demo data if API fails
      }
    };

    fetchAIInsights();
  }, []);

  const impactColors = {
    'High': theme.palette.error.main,
    'Medium': theme.palette.warning.main,
    'Low': theme.palette.success.main
  };

  return (
    <Box>
      {/* AI Predictions Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {safeInsights.predictions.map((pred, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Fade in timeout={600 + index * 200}>
              <AICard>
                <CardContent sx={{ p: 2.5 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                    <Box>
                      <Typography color="text.secondary" variant="body2" gutterBottom>
                        {pred.metric}
                      </Typography>
                      <Typography variant="h5" fontWeight="bold">
                        {pred.current}%
                      </Typography>
                    </Box>
                    <PulsingAvatar sx={{ width: 48, height: 48 }}>
                      <PsychologyOutlined />
                    </PulsingAvatar>
                  </Box>
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      AI Prediction: {pred.predicted}%
                    </Typography>
                    <LinearProgress 
                      variant="determinate" 
                      value={pred.predicted} 
                      sx={{ height: 6, borderRadius: 3 }}
                    />
                  </Box>
                  <Chip 
                    label={`${pred.confidence}% confidence`} 
                    size="small" 
                    color="primary" 
                    variant="outlined"
                  />
                </CardContent>
              </AICard>
            </Fade>
          </Grid>
        ))}
      </Grid>

      {/* AI Trends and Recommendations */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {/* Trends Chart */}
        <Grid item xs={12} lg={8}>
          <Fade in timeout={800}>
            <AICard sx={{ height: 400 }}>
              <CardContent sx={{ p: 3, height: '100%' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <AutoGraphOutlined sx={{ mr: 1, color: 'primary.main' }} />
                  <Typography variant="h6" fontWeight="bold">
                    AI-Powered Trends & Predictions
                  </Typography>
                  <Chip 
                    label="Real-time" 
                    size="small" 
                    color="success" 
                    sx={{ ml: 2 }}
                  />
                </Box>
                <Box sx={{ height: 300 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart 
                      data={safeInsights.trends}
                      margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient id="savingsGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={theme.palette.primary.main} stopOpacity={0.3}/>
                          <stop offset="95%" stopColor={theme.palette.primary.main} stopOpacity={0}/>
                        </linearGradient>
                        <linearGradient id="predictionGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={theme.palette.secondary.main} stopOpacity={0.3}/>
                          <stop offset="95%" stopColor={theme.palette.secondary.main} stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke={alpha(theme.palette.divider, 0.3)} />
                      <XAxis dataKey="month" stroke={theme.palette.text.secondary} />
                      <YAxis stroke={theme.palette.text.secondary} />
                      <Tooltip 
                        contentStyle={{
                          backgroundColor: alpha(theme.palette.background.paper, 0.9),
                          border: `1px solid ${alpha(theme.palette.divider, 0.2)}`,
                          borderRadius: 8,
                          backdropFilter: 'blur(10px)'
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="savings"
                        stroke={theme.palette.primary.main}
                        fillOpacity={1}
                        fill="url(#savingsGradient)"
                        strokeWidth={2}
                        name="Current Savings %"
                      />
                      <Area
                        type="monotone"
                        dataKey="prediction"
                        stroke={theme.palette.secondary.main}
                        fill="url(#predictionGradient)"
                        strokeWidth={3}
                        strokeDasharray="5 5"
                        name="AI Prediction %"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </Box>
              </CardContent>
            </AICard>
          </Fade>
        </Grid>

        {/* Recommendations */}
        <Grid item xs={12} lg={4}>
          <Fade in timeout={1000}>
            <AICard sx={{ height: 400 }}>
              <CardContent sx={{ p: 3, height: '100%', overflow: 'auto' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                  <SmartToyOutlined sx={{ mr: 1, color: 'primary.main' }} />
                  <Typography variant="h6" fontWeight="bold">
                    AI Recommendations
                  </Typography>
                </Box>
                {safeInsights.recommendations.map((rec, index) => (
                  <Box key={index} sx={{ mb: 3, p: 2, bgcolor: alpha(theme.palette.background.paper, 0.5), borderRadius: 2 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                      <Typography variant="subtitle2" fontWeight="bold">
                        {rec.title}
                      </Typography>
                      <Chip 
                        label={rec.impact} 
                        size="small" 
                        sx={{ 
                          bgcolor: alpha(impactColors[rec.impact], 0.1),
                          color: impactColors[rec.impact],
                          fontWeight: 'bold'
                        }}
                      />
                    </Box>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      {rec.description}
                    </Typography>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 1 }}>
                      <Typography variant="body2" fontWeight="bold" color="success.main">
                        {rec.savings}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {rec.confidence}% confidence
                      </Typography>
                    </Box>
                  </Box>
                ))}
              </CardContent>
            </AICard>
          </Fade>
        </Grid>
      </Grid>

      {/* Anomaly Detection */}
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Fade in timeout={1200}>
            <AICard>
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <InsightsOutlined sx={{ mr: 1, color: 'primary.main' }} />
                    <Typography variant="h6" fontWeight="bold">
                      Anomaly Detection Dashboard
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', gap: 2 }}>
                    <Chip 
                      label={`${safeInsights.anomalies.detected} detected`} 
                      color="warning" 
                      variant="outlined"
                    />
                    <Chip 
                      label={`${safeInsights.anomalies.resolved} resolved`} 
                      color="success" 
                      variant="outlined"
                    />
                    <Chip 
                      label={`${safeInsights.anomalies.critical} critical`} 
                      color="error" 
                      variant="outlined"
                    />
                  </Box>
                </Box>
                <Box sx={{ height: 200 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart 
                      data={safeInsights.anomalies.trend}
                      margin={{ top: 10, right: 30, left: 20, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke={alpha(theme.palette.divider, 0.3)} />
                      <XAxis 
                        dataKey="hour" 
                        stroke={theme.palette.text.secondary}
                        tickFormatter={(value) => `${value}:00`}
                      />
                      <YAxis stroke={theme.palette.text.secondary} />
                      <Tooltip 
                        formatter={(value) => [value, 'Anomalies']}
                        contentStyle={{
                          backgroundColor: alpha(theme.palette.background.paper, 0.9),
                          border: `1px solid ${alpha(theme.palette.divider, 0.2)}`,
                          borderRadius: 8,
                          backdropFilter: 'blur(10px)'
                        }}
                      />
                      <Bar 
                        dataKey="anomalies" 
                        fill={theme.palette.warning.main}
                        radius={[4, 4, 0, 0]}
                        name="Anomalies"
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </Box>
              </CardContent>
            </AICard>
          </Fade>
        </Grid>
      </Grid>
    </Box>
  );
}

export default EnhancedAIInsights;