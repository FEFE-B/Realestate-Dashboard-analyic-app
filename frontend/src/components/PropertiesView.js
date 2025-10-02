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

const PropertiesView = ({ user }) => {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchProperties();
  }, []);

  const fetchProperties = async () => {
    try {
      setLoading(true);
      try {
        const data = await apiService.getProperties();
        setProperties(data);
      } catch (apiError) {
        console.warn('API not available, using mock data');
        setProperties(getMockProperties());
      }
    } catch (error) {
      setError('Failed to load properties');
    } finally {
      setLoading(false);
    }
  };

  const getMockProperties = () => [
    { id: 1, address: '123 Main St', type: 'Residential', value: 450000, bedrooms: 3, bathrooms: 2, sqft: 1800, status: 'Active' },
    { id: 2, address: '456 Oak Ave', type: 'Commercial', value: 1200000, bedrooms: null, bathrooms: 4, sqft: 3500, status: 'Active' },
    { id: 3, address: '789 Pine Rd', type: 'Residential', value: 320000, bedrooms: 2, bathrooms: 1, sqft: 1200, status: 'Pending' },
    { id: 4, address: '101 Business Blvd', type: 'Commercial', value: 2100000, bedrooms: null, bathrooms: 8, sqft: 5500, status: 'Active' },
  ];

  const columns = [
    { field: 'id', headerName: 'ID', width: 70 },
    { field: 'address', headerName: 'Address', width: 250 },
    { field: 'type', headerName: 'Type', width: 120 },
    { field: 'value', headerName: 'Value', width: 130, valueFormatter: (params) => `$${params.value?.toLocaleString()}` },
    { field: 'bedrooms', headerName: 'Beds', width: 80 },
    { field: 'bathrooms', headerName: 'Baths', width: 80 },
    { field: 'sqft', headerName: 'Sq Ft', width: 100, valueFormatter: (params) => params.value?.toLocaleString() },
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
          Properties
        </Typography>
        <Button variant="contained" startIcon={<AddIcon />}>
          Add Property
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Paper sx={{ height: 600, width: '100%' }}>
        <DataGrid
          rows={properties}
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

export default PropertiesView;