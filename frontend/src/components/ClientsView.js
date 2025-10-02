import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Button,
  Alert,
  CircularProgress,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { Add as AddIcon } from '@mui/icons-material';
import { apiService } from '../services/apiService';

const ClientsView = ({ user }) => {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchClients();
  }, []);

  const fetchClients = async () => {
    try {
      setLoading(true);
      try {
        const data = await apiService.getClients();
        setClients(data);
      } catch (apiError) {
        console.warn('API not available, using mock data');
        setClients(getMockClients());
      }
    } catch (error) {
      setError('Failed to load clients');
    } finally {
      setLoading(false);
    }
  };

  const getMockClients = () => [
    { id: 1, name: 'John Smith', email: 'john.smith@email.com', phone: '555-0123', properties: 3, totalValue: 1200000, status: 'Active' },
    { id: 2, name: 'Sarah Johnson', email: 'sarah.j@email.com', phone: '555-0456', properties: 1, totalValue: 450000, status: 'Active' },
    { id: 3, name: 'Michael Brown', email: 'm.brown@email.com', phone: '555-0789', properties: 5, totalValue: 2100000, status: 'Active' },
    { id: 4, name: 'Lisa Davis', email: 'lisa.davis@email.com', phone: '555-0321', properties: 2, totalValue: 850000, status: 'Pending' },
  ];

  const columns = [
    { field: 'id', headerName: 'ID', width: 70 },
    { field: 'name', headerName: 'Name', width: 180 },
    { field: 'email', headerName: 'Email', width: 220 },
    { field: 'phone', headerName: 'Phone', width: 130 },
    { field: 'properties', headerName: 'Properties', width: 100 },
    { field: 'totalValue', headerName: 'Total Value', width: 150, valueFormatter: (params) => `$${params.value?.toLocaleString()}` },
    { field: 'status', headerName: 'Status', width: 100 },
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
          Clients
        </Typography>
        <Button variant="contained" startIcon={<AddIcon />}>
          Add Client
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Paper sx={{ height: 600, width: '100%' }}>
        <DataGrid
          rows={clients}
          columns={columns}
          pageSize={10}
          rowsPerPageOptions={[10]}
          checkboxSelection
          disableSelectionOnClick
        />
      </Paper>
    </Box>
  );
};

export default ClientsView;