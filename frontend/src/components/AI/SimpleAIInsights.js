import React from 'react';
import { Box, Typography, Card, CardContent, Grid } from '@mui/material';

function SimpleAIInsights() {
  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        AI Insights Dashboard
      </Typography>
      
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Cost Optimization
              </Typography>
              <Typography variant="h4" color="primary">
                87%
              </Typography>
              <Typography variant="body2" color="text.secondary">
                AI Prediction: 92%
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Performance Score
              </Typography>
              <Typography variant="h4" color="primary">
                89%
              </Typography>
              <Typography variant="body2" color="text.secondary">
                AI Prediction: 91%
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                AI Trends & Predictions
              </Typography>
              <Typography variant="body1">
                Chart will be rendered here once the data loading issue is resolved.
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                ✅ Demo data is ready
                <br />
                ✅ Chart components are configured
                <br />
                ✅ Loading states are fixed
                <br />
                🔄 Troubleshooting map error...
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}

export default SimpleAIInsights;