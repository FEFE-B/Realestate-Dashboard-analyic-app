import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Button,
  Alert,
  CircularProgress,
  Grid,
  Card,
  CardContent,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { Add as AddIcon, Download as DownloadIcon } from '@mui/icons-material';
import { apiService } from '../services/apiService';

const ReportsView = ({ user }) => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      setLoading(true);
      try {
        const data = await apiService.getReports();
        setReports(data);
      } catch (apiError) {
        console.warn('API not available, using mock data');
        setReports(getMockReports());
      }
    } catch (error) {
      setError('Failed to load reports');
    } finally {
      setLoading(false);
    }
  };

  const getMockReports = () => [
    { 
      id: 1, 
      name: 'Monthly Portfolio Summary', 
      type: 'portfolio', 
      status: 'completed', 
      createdAt: new Date().toISOString(),
      size: '2.4 MB',
      format: 'PDF'
    },
    { 
      id: 2, 
      name: 'Property Valuation Report', 
      type: 'valuation', 
      status: 'processing', 
      createdAt: new Date().toISOString(),
      size: '1.8 MB',
      format: 'PDF'
    },
    { 
      id: 3, 
      name: 'Market Analysis Q3 2025', 
      type: 'market', 
      status: 'completed', 
      createdAt: new Date().toISOString(),
      size: '3.2 MB',
      format: 'PDF'
    },
  ];

  const handleDownload = async (reportId) => {
    try {
      const blob = await apiService.downloadReport(reportId);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `report-${reportId}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Download failed:', error);
    }
  };

  const columns = [
    { field: 'id', headerName: 'ID', width: 70 },
    { field: 'name', headerName: 'Report Name', width: 250 },
    { field: 'type', headerName: 'Type', width: 130 },
    { field: 'status', headerName: 'Status', width: 120 },
    { field: 'format', headerName: 'Format', width: 100 },
    { field: 'size', headerName: 'Size', width: 100 },
    { 
      field: 'createdAt', 
      headerName: 'Created', 
      width: 150,
      valueFormatter: (params) => new Date(params.value).toLocaleDateString()
    },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 120,
      renderCell: (params) => (
        <Button
          size="small"
          startIcon={<DownloadIcon />}
          onClick={() => handleDownload(params.row.id)}
          disabled={params.row.status !== 'completed'}
        >
          Download
        </Button>
      ),
    },
  ];

  const reportTypes = [
    { title: 'Portfolio Summary', description: 'Comprehensive overview of your property portfolio' },
    { title: 'Market Analysis', description: 'Current market trends and insights' },
    { title: 'Property Valuation', description: 'Individual property valuation reports' },
    { title: 'Performance Report', description: 'ROI and performance analytics' },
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
      <Typography variant="h4" gutterBottom>
        Reports & Analytics
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12}>
          <Typography variant="h6" gutterBottom>
            Generate New Report
          </Typography>
        </Grid>
        {reportTypes.map((report, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  {report.title}
                </Typography>
                <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
                  {report.description}
                </Typography>
                <Button variant="outlined" fullWidth startIcon={<AddIcon />}>
                  Generate
                </Button>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Paper sx={{ height: 500, width: '100%' }}>
        <Typography variant="h6" sx={{ p: 2 }}>
          Recent Reports
        </Typography>
        <DataGrid
          rows={reports}
          columns={columns}
          pageSize={10}
          rowsPerPageOptions={[10]}
          disableSelectionOnClick
        />
      </Paper>
    </Box>
  );
};

export default ReportsView;