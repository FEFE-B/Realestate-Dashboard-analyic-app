import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import axios from 'axios';

// Components
import Dashboard from './components/Dashboard';
import LoginForm from './components/LoginForm';
import Sidebar from './components/Sidebar';
import PropertiesView from './components/PropertiesView';
import ClientsView from './components/ClientsView';
import AlertsView from './components/AlertsView';
import ReportsView from './components/ReportsView';
import SettingsView from './components/SettingsView';
import TailwindTest from './TailwindTest';

// Services
import { authService } from './services/authService';
import { apiService } from './services/apiService';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
  },
  typography: {
    h4: {
      fontWeight: 600,
    },
    h6: {
      fontWeight: 500,
    },
  },
});

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    // Check for existing authentication
    const initializeAuth = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          // Set default axios headers
          axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
          
          // Verify token and get user info
          const userInfo = await authService.getCurrentUser();
          setUser(userInfo);
        } catch (error) {
          console.error('Authentication failed:', error);
          localStorage.removeItem('token');
          delete axios.defaults.headers.common['Authorization'];
        }
      }
      setLoading(false);
    };

    initializeAuth();
  }, []);

  const handleLogin = async (credentials) => {
    try {
      const response = await authService.login(credentials);
      setUser(response.user);
      // Set axios defaults for future requests
      axios.defaults.headers.common['Authorization'] = `Bearer ${response.token}`;
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.message || 'Login failed' 
      };
    }
  };

  const handleLogout = () => {
    authService.logout();
    setUser(null);
    delete axios.defaults.headers.common['Authorization'];
  };

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  if (loading) {
    return (
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <div style={{ 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center', 
          height: '100vh' 
        }}>
          Loading...
        </div>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        {!user ? (
          <LoginForm onLogin={handleLogin} />
        ) : (
          <div style={{ display: 'flex', height: '100vh' }}>
            <Sidebar 
              open={sidebarOpen} 
              onToggle={toggleSidebar}
              user={user}
              onLogout={handleLogout}
            />
            <div style={{ 
              flexGrow: 1, 
              marginLeft: sidebarOpen ? 240 : 60,
              transition: 'margin 0.3s',
              overflow: 'auto'
            }}>
              <Routes>
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route path="/dashboard" element={<Dashboard user={user} />} />
                <Route path="/properties" element={<PropertiesView user={user} />} />
                <Route path="/clients" element={<ClientsView user={user} />} />
                <Route path="/alerts" element={<AlertsView user={user} />} />
                <Route path="/reports" element={<ReportsView user={user} />} />
                <Route path="/settings" element={<SettingsView user={user} />} />
                <Route path="/tailwind-test" element={<TailwindTest />} />
              </Routes>
            </div>
          </div>
        )}
      </Router>
    </ThemeProvider>
  );
}

export default App;
