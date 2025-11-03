import React from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, BarChart, Bar } from 'recharts';
import { Box, Typography, Paper } from '@mui/material';

const ChartDebugTest = () => {
  // Test data for pie chart
  const pieData = [
    { name: 'AWS', value: 32 },
    { name: 'Azure', value: 21 },
    { name: 'GCP', value: 8 },
    { name: 'Others', value: 39 }
  ];

  // Test data for area chart
  const areaData = [
    { month: 'Jan', value: 30 },
    { month: 'Feb', value: 45 },
    { month: 'Mar', value: 60 },
    { month: 'Apr', value: 55 },
    { month: 'May', value: 70 }
  ];

  // Test data for bar chart
  const barData = [
    { hour: 0, count: 2 },
    { hour: 1, count: 1 },
    { hour: 2, count: 3 },
    { hour: 3, count: 0 },
    { hour: 4, count: 2 }
  ];

  const colors = ['#FF9900', '#0078D4', '#4285F4', '#00C49F'];

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>Chart Debug Test</Typography>
      
      {/* Pie Chart Test */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Typography variant="h6" gutterBottom>Pie Chart Test</Typography>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
            <Pie
              data={pieData}
              cx="50%"
              cy="50%"
              innerRadius={50}
              outerRadius={90}
              paddingAngle={2}
              dataKey="value"
              label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
            >
              {pieData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </Paper>

      {/* Area Chart Test */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Typography variant="h6" gutterBottom>Area Chart Test</Typography>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={areaData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Area
              type="monotone"
              dataKey="value"
              stroke="#8884d8"
              fill="#8884d8"
              fillOpacity={0.3}
            />
          </AreaChart>
        </ResponsiveContainer>
      </Paper>

      {/* Bar Chart Test */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Typography variant="h6" gutterBottom>Bar Chart Test</Typography>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={barData} margin={{ top: 10, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="hour" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="count" fill="#8884d8" />
          </BarChart>
        </ResponsiveContainer>
      </Paper>

      <Typography variant="body2" color="text.secondary">
        If you can see all three charts above with data, then the chart libraries are working correctly.
        The issue might be with data loading or component initialization.
      </Typography>
    </Box>
  );
};

export default ChartDebugTest;