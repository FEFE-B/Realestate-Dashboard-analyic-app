import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:4000/api';

class ApiService {
  constructor() {
    this.api = axios.create({
      baseURL: API_BASE_URL,
    });

    // Add request interceptor to include auth token
    this.api.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Add response interceptor to handle errors
    this.api.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          // Token expired or invalid
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  // Properties API
  async getProperties(params = {}) {
    const response = await this.api.get('/properties', { params });
    return response.data;
  }

  async getProperty(id) {
    const response = await this.api.get(`/properties/${id}`);
    return response.data;
  }

  async createProperty(propertyData) {
    const response = await this.api.post('/properties', propertyData);
    return response.data;
  }

  async updateProperty(id, propertyData) {
    const response = await this.api.put(`/properties/${id}`, propertyData);
    return response.data;
  }

  async deleteProperty(id) {
    const response = await this.api.delete(`/properties/${id}`);
    return response.data;
  }

  // Clients API
  async getClients(params = {}) {
    const response = await this.api.get('/clients', { params });
    return response.data;
  }

  async getClient(id) {
    const response = await this.api.get(`/clients/${id}`);
    return response.data;
  }

  async createClient(clientData) {
    const response = await this.api.post('/clients', clientData);
    return response.data;
  }

  async updateClient(id, clientData) {
    const response = await this.api.put(`/clients/${id}`, clientData);
    return response.data;
  }

  async deleteClient(id) {
    const response = await this.api.delete(`/clients/${id}`);
    return response.data;
  }

  // Alerts API
  async getAlerts(params = {}) {
    const response = await this.api.get('/alerts', { params });
    return response.data;
  }

  async getAlert(id) {
    const response = await this.api.get(`/alerts/${id}`);
    return response.data;
  }

  async createAlert(alertData) {
    const response = await this.api.post('/alerts', alertData);
    return response.data;
  }

  async updateAlert(id, alertData) {
    const response = await this.api.put(`/alerts/${id}`, alertData);
    return response.data;
  }

  async deleteAlert(id) {
    const response = await this.api.delete(`/alerts/${id}`);
    return response.data;
  }

  async markAlertAsRead(id) {
    const response = await this.api.put(`/alerts/${id}/read`);
    return response.data;
  }

  // Reports API
  async getReports(params = {}) {
    const response = await this.api.get('/reports', { params });
    return response.data;
  }

  async getReport(id) {
    const response = await this.api.get(`/reports/${id}`);
    return response.data;
  }

  async generateReport(reportData) {
    const response = await this.api.post('/reports/generate', reportData);
    return response.data;
  }

  async downloadReport(id) {
    const response = await this.api.get(`/reports/${id}/download`, {
      responseType: 'blob',
    });
    return response.data;
  }

  // Dashboard API
  async getDashboardData() {
    const response = await this.api.get('/dashboard');
    return response.data;
  }

  async getInsights(params = {}) {
    const response = await this.api.get('/insights', { params });
    return response.data;
  }

  // Health check
  async healthCheck() {
    try {
      const response = await this.api.get('/health');
      return response.data;
    } catch (error) {
      throw new Error('API is not available');
    }
  }
}

export const apiService = new ApiService();