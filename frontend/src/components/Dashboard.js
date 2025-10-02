import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Paper,
  Typography,
  Card,
  CardContent,
  Alert,
  CircularProgress,
  List,
  ListItem,
  ListItemText,
  Chip,
  Button,
} from '@mui/material';
import {
  TrendingUp,
  Home,
  People,
  Notifications,
  AttachMoney,
  ShowChart,
} from '@mui/icons-material';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { apiService } from '../services/apiService';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const Dashboard = ({ user }) => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      // If API is not available, use mock data
      try {
        const data = await apiService.getDashboardData();
        setDashboardData(data);
      } catch (apiError) {
        console.warn('API not available, using mock data:', apiError.message);
        setDashboardData(getMockDashboardData());
      }
    } catch (error) {
      setError('Failed to load dashboard data');
      console.error('Dashboard error:', error);
    } finally {
      setLoading(false);
    }
  };

  const getMockDashboardData = () => ({
    stats: {
      totalProperties: 156,
      totalClients: 42,
      activeAlerts: 8,
      monthlyRevenue: 125000,
      portfolioValue: 12500000,
      occupancyRate: 94.2,
    },
    recentAlerts: [
      { id: 1, type: 'price_drop', message: 'Property value decreased by 5%', property: '123 Main St', severity: 'warning', date: new Date() },
      { id: 2, type: 'market_shift', message: 'Market conditions changed in Downtown area', property: null, severity: 'info', date: new Date() },
      { id: 3, type: 'maintenance', message: 'Maintenance required for HVAC system', property: '456 Oak Ave', severity: 'error', date: new Date() },
    ],
    chartData: {
      propertyValues: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
        datasets: [{
          label: 'Portfolio Value ($M)',
          data: [11.2, 11.8, 12.1, 11.9, 12.3, 12.5],
          borderColor: 'rgb(75, 192, 192)',
          backgroundColor: 'rgba(75, 192, 192, 0.2)',
          tension: 0.1,
        }],
      },
      propertyTypes: {
        labels: ['Residential', 'Commercial', 'Industrial', 'Land'],
        datasets: [{
          data: [65, 20, 10, 5],
          backgroundColor: [
            'rgba(54, 162, 235, 0.8)',
            'rgba(255, 99, 132, 0.8)',
            'rgba(255, 205, 86, 0.8)',
            'rgba(75, 192, 192, 0.8)',
          ],
        }],
      },
      monthlyRevenue: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
        datasets: [{
          label: 'Revenue ($K)',
          data: [95, 108, 115, 120, 118, 125],
          backgroundColor: 'rgba(153, 102, 255, 0.8)',
        }],
      },
    },
  });

  const StatCard = ({ title, value, icon, color = 'primary.main' }) => (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
          <Box sx={{ color, mr: 1 }}>
            {icon}
          </Box>
          <Typography variant="h6" component="div">
            {title}
          </Typography>
        </Box>
        <Typography variant="h4" component="div" sx={{ fontWeight: 'bold' }}>
          {value}
        </Typography>
      </CardContent>
    </Card>
  );

  if (loading) {
    return (
      <Box sx={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh' 
      }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">{error}</Alert>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Welcome back, {user?.name || 'User'}!
      </Typography>
      <Typography variant="body1" color="textSecondary" sx={{ mb: 3 }}>
        Here's your real estate portfolio overview
      </Typography>

      {/* Stats Grid */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={2}>
          <StatCard
            title="Properties"
            value={dashboardData?.stats?.totalProperties || 0}
            icon={<Home />}
            color="primary.main"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={2}>
          <StatCard
            title="Clients"
            value={dashboardData?.stats?.totalClients || 0}
            icon={<People />}
            color="secondary.main"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={2}>
          <StatCard
            title="Active Alerts"
            value={dashboardData?.stats?.activeAlerts || 0}
            icon={<Notifications />}
            color="error.main"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={2}>
          <StatCard
            title="Monthly Revenue"
            value={`$${((dashboardData?.stats?.monthlyRevenue || 0) / 1000).toFixed(0)}K`}
            icon={<AttachMoney />}
            color="success.main"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={2}>
          <StatCard
            title="Portfolio Value"
            value={`$${((dashboardData?.stats?.portfolioValue || 0) / 1000000).toFixed(1)}M`}
            icon={<TrendingUp />}
            color="info.main"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={2}>
          <StatCard
            title="Occupancy Rate"
            value={`${dashboardData?.stats?.occupancyRate || 0}%`}
            icon={<ShowChart />}
            color="warning.main"
          />
        </Grid>
      </Grid>

      {/* Charts and Recent Activity */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 2, mb: 3 }}>
            <Typography variant="h6" gutterBottom>
              Portfolio Value Trend
            </Typography>
            <Box sx={{ height: 300 }}>
              <Line
                data={dashboardData?.chartData?.propertyValues || { labels: [], datasets: [] }}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      position: 'top',
                    },
                  },
                }}
              />
            </Box>
          </Paper>

          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Monthly Revenue
            </Typography>
            <Box sx={{ height: 300 }}>
              <Bar
                data={dashboardData?.chartData?.monthlyRevenue || { labels: [], datasets: [] }}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      position: 'top',
                    },
                  },
                }}
              />
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 2, mb: 3 }}>
            <Typography variant="h6" gutterBottom>
              Property Types
            </Typography>
            <Box sx={{ height: 300, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
              <Doughnut
                data={dashboardData?.chartData?.propertyTypes || { labels: [], datasets: [] }}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      position: 'bottom',
                    },
                  },
                }}
              />
            </Box>
          </Paper>

          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Recent Alerts
            </Typography>
            <List>
              {dashboardData?.recentAlerts?.map((alert) => (
                <ListItem key={alert.id} divider>
                  <ListItemText
                    primary={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Chip
                          size="small"
                          label={alert.severity}
                          color={
                            alert.severity === 'error' ? 'error' :
                            alert.severity === 'warning' ? 'warning' : 'info'
                          }
                        />
                        <Typography variant="body2">
                          {alert.message}
                        </Typography>
                      </Box>
                    }
                    secondary={alert.property || 'General'}
                  />
                </ListItem>
              )) || (
                <ListItem>
                  <ListItemText primary="No recent alerts" />
                </ListItem>
              )}
            </List>
            <Button variant="outlined" fullWidth sx={{ mt: 2 }}>
              View All Alerts
            </Button>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;