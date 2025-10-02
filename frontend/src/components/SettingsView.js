import React, { useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  TextField,
  Button,
  Switch,
  FormControlLabel,
  Divider,
  Alert,
  Grid,
} from '@mui/material';

const SettingsView = ({ user }) => {
  const [settings, setSettings] = useState({
    notifications: {
      email: true,
      push: false,
      alerts: true,
      reports: true,
    },
    preferences: {
      theme: 'light',
      currency: 'USD',
      timezone: 'America/New_York',
    },
    profile: {
      name: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      company: user?.company || '',
    },
  });
  
  const [message, setMessage] = useState('');

  const handleNotificationChange = (key) => {
    setSettings(prev => ({
      ...prev,
      notifications: {
        ...prev.notifications,
        [key]: !prev.notifications[key],
      },
    }));
  };

  const handleProfileChange = (field, value) => {
    setSettings(prev => ({
      ...prev,
      profile: {
        ...prev.profile,
        [field]: value,
      },
    }));
  };

  const handleSave = () => {
    // In a real app, this would save to the API
    setMessage('Settings saved successfully!');
    setTimeout(() => setMessage(''), 3000);
  };

  return (
    <Box sx={{ p: 3, maxWidth: 800 }}>
      <Typography variant="h4" gutterBottom>
        Settings
      </Typography>

      {message && (
        <Alert severity="success" sx={{ mb: 3 }}>
          {message}
        </Alert>
      )}

      {/* Profile Settings */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Profile Information
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Name"
              value={settings.profile.name}
              onChange={(e) => handleProfileChange('name', e.target.value)}
              margin="normal"
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Email"
              value={settings.profile.email}
              onChange={(e) => handleProfileChange('email', e.target.value)}
              margin="normal"
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Phone"
              value={settings.profile.phone}
              onChange={(e) => handleProfileChange('phone', e.target.value)}
              margin="normal"
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Company"
              value={settings.profile.company}
              onChange={(e) => handleProfileChange('company', e.target.value)}
              margin="normal"
            />
          </Grid>
        </Grid>
      </Paper>

      {/* Notification Settings */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Notifications
        </Typography>
        <Box sx={{ ml: 2 }}>
          <FormControlLabel
            control={
              <Switch
                checked={settings.notifications.email}
                onChange={() => handleNotificationChange('email')}
              />
            }
            label="Email Notifications"
          />
          <FormControlLabel
            control={
              <Switch
                checked={settings.notifications.push}
                onChange={() => handleNotificationChange('push')}
              />
            }
            label="Push Notifications"
          />
          <FormControlLabel
            control={
              <Switch
                checked={settings.notifications.alerts}
                onChange={() => handleNotificationChange('alerts')}
              />
            }
            label="Alert Notifications"
          />
          <FormControlLabel
            control={
              <Switch
                checked={settings.notifications.reports}
                onChange={() => handleNotificationChange('reports')}
              />
            }
            label="Report Notifications"
          />
        </Box>
      </Paper>

      {/* Preferences */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Preferences
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={4}>
            <TextField
              fullWidth
              select
              label="Theme"
              value={settings.preferences.theme}
              SelectProps={{
                native: true,
              }}
              margin="normal"
            >
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </TextField>
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField
              fullWidth
              select
              label="Currency"
              value={settings.preferences.currency}
              SelectProps={{
                native: true,
              }}
              margin="normal"
            >
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
              <option value="GBP">GBP (£)</option>
            </TextField>
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField
              fullWidth
              select
              label="Timezone"
              value={settings.preferences.timezone}
              SelectProps={{
                native: true,
              }}
              margin="normal"
            >
              <option value="America/New_York">Eastern Time</option>
              <option value="America/Chicago">Central Time</option>
              <option value="America/Denver">Mountain Time</option>
              <option value="America/Los_Angeles">Pacific Time</option>
            </TextField>
          </Grid>
        </Grid>
      </Paper>

      {/* Save Button */}
      <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
        <Button
          variant="contained"
          size="large"
          onClick={handleSave}
        >
          Save Settings
        </Button>
      </Box>
    </Box>
  );
};

export default SettingsView;