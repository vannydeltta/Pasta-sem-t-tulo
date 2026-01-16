// Real base44 client for backend integration
const API_BASE_URL = process.env.NODE_ENV === 'production'
  ? 'https://api.leidycleaner.com'
  : 'http://localhost:3001';

// Helper function to make API requests
const apiRequest = async (endpoint, options = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  };

  // Add auth token if available
  const token = localStorage.getItem('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  try {
    const response = await fetch(url, config);

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Network error' }));
      throw new Error(error.error || `HTTP ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('API Request failed:', error);
    throw error;
  }
};

export const base44 = {
  auth: {
    me: async () => {
      try {
        const response = await apiRequest('/api/auth/me');
        return response.user;
      } catch (error) {
        // User not authenticated
        return null;
      }
    },

    login: async (email, password) => {
      const response = await apiRequest('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });

      // Store token
      localStorage.setItem('auth_token', response.token);

      return response;
    },

    register: async (userData) => {
      const response = await apiRequest('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify(userData),
      });

      // Store token
      localStorage.setItem('auth_token', response.token);

      return response;
    },

    logout: () => {
      localStorage.removeItem('auth_token');
    },

    redirectToLogin: () => {
      // For now, just remove token
      localStorage.removeItem('auth_token');
    }
  },

  entities: {
    // User management
    User: {
      list: async () => await apiRequest('/api/users'),
      get: async (id) => await apiRequest(`/api/users/${id}`),
      update: async (id, data) => await apiRequest(`/api/users/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),
      delete: async (id) => await apiRequest(`/api/users/${id}`, {
        method: 'DELETE',
      }),
    },

    // Cleaner profiles
    CleanerProfile: {
      list: async (sort = '') => await apiRequest(`/api/cleaners${sort ? `?sort=${sort}` : ''}`),
      filter: async (filters, sort = '') => {
        const query = new URLSearchParams({ ...filters, sort }).toString();
        return await apiRequest(`/api/cleaners?${query}`);
      },
      get: async (id) => await apiRequest(`/api/cleaners/${id}`),
      create: async (data) => await apiRequest('/api/cleaners', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
      update: async (id, data) => await apiRequest(`/api/cleaners/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),
      delete: async (id) => await apiRequest(`/api/cleaners/${id}`, {
        method: 'DELETE',
      }),
    },

    // Client profiles
    ClientProfile: {
      list: async (sort = '') => await apiRequest(`/api/clients${sort ? `?sort=${sort}` : ''}`),
      filter: async (filters, sort = '') => {
        const query = new URLSearchParams({ ...filters, sort }).toString();
        return await apiRequest(`/api/clients?${query}`);
      },
      get: async (id) => await apiRequest(`/api/clients/${id}`),
      create: async (data) => await apiRequest('/api/clients', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
      update: async (id, data) => await apiRequest(`/api/clients/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),
      delete: async (id) => await apiRequest(`/api/clients/${id}`, {
        method: 'DELETE',
      }),
    },

    // Cleanings (services)
    CleaningRequest: {
      list: async (sort = '') => await apiRequest(`/api/cleanings${sort ? `?sort=${sort}` : ''}`),
      filter: async (filters, sort = '') => {
        const query = new URLSearchParams({ ...filters, sort }).toString();
        return await apiRequest(`/api/cleanings?${query}`);
      },
      get: async (id) => await apiRequest(`/api/cleanings/${id}`),
      create: async (data) => await apiRequest('/api/cleanings', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
      update: async (id, data) => await apiRequest(`/api/cleanings/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),
      delete: async (id) => await apiRequest(`/api/cleanings/${id}`, {
        method: 'DELETE',
      }),
    },

    // Payments
    Payment: {
      list: async () => await apiRequest('/api/payments'),
      get: async (id) => await apiRequest(`/api/payments/${id}`),
      create: async (data) => await apiRequest('/api/payments', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
      update: async (id, data) => await apiRequest(`/api/payments/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),
    },

    // Payment settings (admin)
    PaymentSettings: {
      list: async () => await apiRequest('/api/settings/payments'),
      create: async (data) => await apiRequest('/api/settings/payments', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
      update: async (id, data) => await apiRequest(`/api/settings/payments/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),
    },

    // Reviews
    Review: {
      list: async () => await apiRequest('/api/reviews'),
      create: async (data) => await apiRequest('/api/reviews', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    },

    // Withdrawals
    Withdrawal: {
      list: async (sort = '') => await apiRequest(`/api/withdrawals${sort ? `?sort=${sort}` : ''}`),
      create: async (data) => await apiRequest('/api/withdrawals', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
      update: async (id, data) => await apiRequest(`/api/withdrawals/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),
    },

    // Rewards
    Reward: {
      list: async () => await apiRequest('/api/rewards'),
      filter: async (filters, sort = '') => {
        const query = new URLSearchParams({ ...filters, sort }).toString();
        return await apiRequest(`/api/rewards?${query}`);
      },
      create: async (data) => await apiRequest('/api/rewards', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    },
  }
};
