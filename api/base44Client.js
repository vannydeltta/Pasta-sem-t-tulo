const API_BASE_URL = 'http://localhost:3001/api';

const apiClient = {
  async request(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    // Add auth token if available
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(url, config);
    if (!response.ok) {
      throw new Error(`API Error: ${response.status} ${response.statusText}`);
    }
    return response.json();
  },

  auth: {
    async register(data) {
      return apiClient.request('/auth/register', {
        method: 'POST',
        body: JSON.stringify(data),
      });
    },
    async login(data) {
      const result = await apiClient.request('/auth/login', {
        method: 'POST',
        body: JSON.stringify(data),
      });
      if (result.token) {
        localStorage.setItem('token', result.token);
      }
      return result;
    },
    async me() {
      return apiClient.request('/auth/me');
    },
    redirectToLogin(currentUrl) {
      // For now, just log
      console.log('Redirect to login from:', currentUrl);
    },
  },

  entities: {
    CleaningRequest: {
      async list(sort = '', limit = 10) {
        const params = new URLSearchParams();
        if (sort) params.append('sort', sort);
        if (limit) params.append('limit', limit);
        return apiClient.request(`/cleanings?${params}`);
      },
      async get(id) {
        return apiClient.request(`/cleanings/${id}`);
      },
      async create(data) {
        return apiClient.request('/cleanings', {
          method: 'POST',
          body: JSON.stringify(data),
        });
      },
      async update(id, data) {
        return apiClient.request(`/cleanings/${id}`, {
          method: 'PUT',
          body: JSON.stringify(data),
        });
      },
      async delete(id) {
        return apiClient.request(`/cleanings/${id}`, {
          method: 'DELETE',
        });
      },
    },
    CleanerProfile: {
      async list(sort = '') {
        const params = new URLSearchParams();
        if (sort) params.append('sort', sort);
        return apiClient.request(`/cleaner-profiles?${params}`);
      },
      async filter(filters) {
        const params = new URLSearchParams(filters);
        return apiClient.request(`/cleaner-profiles?${params}`);
      },
    },
    ClientProfile: {
      async list(sort = '') {
        const params = new URLSearchParams();
        if (sort) params.append('sort', sort);
        return apiClient.request(`/client-profiles?${params}`);
      },
    },
    Reward: {
      async filter(filters, sort = '') {
        const params = new URLSearchParams(filters);
        if (sort) params.append('sort', sort);
        return apiClient.request(`/rewards?${params}`);
      },
    },
    Withdrawal: {
      async filter(filters, sort = '') {
        const params = new URLSearchParams(filters);
        if (sort) params.append('sort', sort);
        return apiClient.request(`/withdrawals?${params}`);
      },
      async create(data) {
        return apiClient.request('/withdrawals', {
          method: 'POST',
          body: JSON.stringify(data),
        });
      },
    },
  },
};

export const base44 = apiClient;