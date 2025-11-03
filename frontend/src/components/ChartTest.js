import React from 'react';
import { AreaChart, Area, BarChart, Bar, ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { Box, Typography, Card, CardContent } from '@mui/material';

const testData = [
  { name: 'Jan', savings: 10, prediction: 15 },
  { name: 'Feb', savings: 15, prediction: 20 },
  { name: 'Mar', savings: 12, prediction: 18 },
  { name: 'Apr', savings: 18, prediction: 22 },
  { name: 'May', savings: 20, prediction: 25 }
];

const testAnomalies = [
  { hour: 0, anomalies: 2 },
  { hour: 1, anomalies: 1 },
  { hour: 2, anomalies: 3 },
  { hour: 3, anomalies: 0 },
  { hour: 4, anomalies: 4 }
];

function ChartTest() {
  console.log('ChartTest rendering with data:', testData);
  console.log('Anomaly data:', testAnomalies);

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>Chart Test Page</Typography>
      
      <Card sx={{ mb: 3, p: 2 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>Area Chart Test</Typography>
          <Box sx={{ height: 300, border: '2px solid green', bgcolor: 'rgba(0,255,0,0.1)' }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={testData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Area type="monotone" dataKey="savings" stroke="#8884d8" fill="#8884d8" />
                <Area type="monotone" dataKey="prediction" stroke="#82ca9d" fill="#82ca9d" />
              </AreaChart>
            </ResponsiveContainer>
          </Box>
        </CardContent>
      </Card>

      <Card sx={{ p: 2 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>Bar Chart Test</Typography>
          <Box sx={{ height: 300, border: '2px solid orange', bgcolor: 'rgba(255,165,0,0.1)' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={testAnomalies}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="hour" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="anomalies" fill="#ff7300" />
              </BarChart>
            </ResponsiveContainer>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}

export default ChartTest;