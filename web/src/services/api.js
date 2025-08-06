import axios from 'axios';

// Create axios instance with default config
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Add user role header for development/mock mode
    const userRole = localStorage.getItem('userRole');
    if (userRole) {
      config.headers['x-user-role'] = userRole;
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Unauthorized - redirect to login
      localStorage.removeItem('authToken');
      localStorage.removeItem('userRole');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// API service methods
export const rideService = {
  // Get all rides for current user
  getRides: async () => {
    const response = await api.get('/rides');
    return response.data;
  },

  // Get available rides (for drivers)
  getAvailableRides: async () => {
    const response = await api.get('/rides/available');
    return response.data;
  },

  // Get specific ride
  getRide: async (id) => {
    const response = await api.get(`/rides/${id}`);
    return response.data;
  },

  // Create new ride booking
  createRide: async (rideData) => {
    const response = await api.post('/rides', rideData);
    return response.data;
  },

  // Update ride
  updateRide: async (id, rideData) => {
    const response = await api.put(`/rides/${id}`, rideData);
    return response.data;
  },

  // Cancel ride
  cancelRide: async (id) => {
    const response = await api.delete(`/rides/${id}`);
    return response.data;
  },

  // Assign driver to ride
  assignDriver: async (rideId, driverData) => {
    const response = await api.post(`/rides/${rideId}/assign`, driverData);
    return response.data;
  },

  // Update ride status
  updateRideStatus: async (rideId, status, additionalData = {}) => {
    const response = await api.put(`/rides/${rideId}/status`, {
      status,
      ...additionalData
    });
    return response.data;
  },

  // Complete ride
  completeRide: async (rideId, completionData) => {
    const response = await api.post(`/rides/${rideId}/complete`, completionData);
    return response.data;
  }
};

export const adminService = {
  // Get all rides (admin only)
  getAllRides: async () => {
    const response = await api.get('/admin/rides');
    return response.data;
  },

  // Export rides as CSV
  exportRides: async () => {
    const response = await api.get('/admin/export', {
      responseType: 'blob'
    });
    return response.data;
  },

  // Send reminders
  sendReminders: async () => {
    const response = await api.post('/notifications/send-reminders');
    return response.data;
  }
};

export const healthService = {
  // Check API health
  checkHealth: async () => {
    const response = await api.get('/health');
    return response.data;
  }
};

// Utility functions
export const downloadCSV = (csvData, filename = 'eldrride-bookings.csv') => {
  const blob = new Blob([csvData], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  window.URL.revokeObjectURL(url);
  document.body.removeChild(a);
};

export const formatError = (error) => {
  if (error.response?.data?.error) {
    return error.response.data.error;
  }
  if (error.message) {
    return error.message;
  }
  return 'An unexpected error occurred';
};

export default api;