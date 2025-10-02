import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Button,
  Alert,
  CircularProgress,
  Chip,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { Add as AddIcon } from '@mui/icons-material';
import { apiService } from '../services/apiService';

const AlertsView = ({ user }) => {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAlerts();
  }, []);

  const fetchAlerts = async () => {
    try {
      setLoading(true);
      try {
        const data = await apiService.getAlerts();
        setAlerts(data);
      } catch (apiError) {
        console.warn('API not available, using mock data');
        setAlerts(getMockAlerts());
      }
    } catch (error) {
      setError('Failed to load alerts');
    } finally {
      setLoading(false);
    }
  };

  const getMockAlerts = () => [
    { id: 1, type: 'price_drop', message: 'Property value decreased by 5%', property: '123 Main St', severity: 'warning', status: 'unread', date: new Date().toISOString() },
    { id: 2, type: 'market_shift', message: 'Market conditions changed in Downtown area', property: 'Downtown District', severity: 'info', status: 'unread', date: new Date().toISOString() },
    { id: 3, type: 'maintenance', message: 'Maintenance required for HVAC system', property: '456 Oak Ave', severity: 'error', status: 'read', date: new Date().toISOString() },
    { id: 4, type: 'opportunity', message: 'New property available in target area', property: '789 Pine Rd', severity: 'success', status: 'unread', date: new Date().toISOString() },
  ];

  const handleMarkAsRead = async (id) => {
    try {
      await apiService.markAlertAsRead(id);
      setAlerts(alerts.map(alert => 
        alert.id === id ? { ...alert, status: 'read' } : alert
      ));
    } catch (error) {
      console.error('Failed to mark alert as read:', error);
    }
  };

  const columns = [
    { field: 'id', headerName: 'ID', width: 70 },
    { 
      field: 'severity', 
      headerName: 'Severity', 
      width: 120,
      renderCell: (params) => (
        <Chip
          label={params.value}
          color={
            params.value === 'error' ? 'error' :
            params.value === 'warning' ? 'warning' :
            params.value === 'success' ? 'success' : 'info'
          }
          size="small"
        />
      )
    },
    { field: 'type', headerName: 'Type', width: 130 },
    { field: 'message', headerName: 'Message', width: 300 },
    { field: 'property', headerName: 'Property/Area', width: 200 },
    { 
      field: 'status', 
      headerName: 'Status', 
      width: 100,
      renderCell: (params) => (
        <Chip
          label={params.value}
          variant={params.value === 'unread' ? 'filled' : 'outlined'}
          color={params.value === 'unread' ? 'primary' : 'default'}
          size="small"
        />
      )
    },
    { 
      field: 'date', 
      headerName: 'Date', 
      width: 150,
      valueFormatter: (params) => new Date(params.value).toLocaleDateString()
    },
  ];

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" gutterBottom>
          Alerts & Notifications
        </Typography>
        <Button variant="contained" startIcon={<AddIcon />}>
          Create Alert
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Paper sx={{ height: 600, width: '100%' }}>
        <DataGrid
          rows={alerts}
          columns={columns}
          pageSize={10}
          rowsPerPageOptions={[10]}
          checkboxSelection
          disableSelectionOnClick
          onRowClick={(params) => {
            if (params.row.status === 'unread') {
              handleMarkAsRead(params.row.id);
            }
          }}
        />
      </Paper>
    </Box>
  );
};

export default AlertsView;