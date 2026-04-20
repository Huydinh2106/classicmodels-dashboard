// API Service Layer - Centralized API communication
const API_BASE = '/api';

const api = {
  // Generic fetch wrapper
  async request(endpoint, options = {}) {
    try {
      const url = `${API_BASE}${endpoint}`;
      const response = await fetch(url, {
        headers: { 'Content-Type': 'application/json' },
        ...options
      });
      if (!response.ok) {
        const err = await response.json().catch(() => ({ error: response.statusText }));
        throw new Error(err.error || 'API Error');
      }
      return await response.json();
    } catch (error) {
      console.error(`API Error [${endpoint}]:`, error);
      throw error;
    }
  },

  // Build query string from params object
  buildQuery(params) {
    const filtered = Object.fromEntries(
      Object.entries(params).filter(([_, v]) => v !== '' && v !== null && v !== undefined)
    );
    return new URLSearchParams(filtered).toString();
  },

  // === Customers ===
  customers: {
    getAll(params = {}) {
      const query = api.buildQuery(params);
      return api.request(`/customers?${query}`);
    },
    getById(id) {
      return api.request(`/customers/${id}`);
    },
    getOrders(id) {
      return api.request(`/customers/${id}/orders`);
    },
    getCountries() {
      return api.request('/customers/countries');
    }
  },

  // === Products ===
  products: {
    getAll(params = {}) {
      const query = api.buildQuery(params);
      return api.request(`/products?${query}`);
    },
    getByCode(code) {
      return api.request(`/products/${code}`);
    },
    getProductLines() {
      return api.request('/products/lines');
    }
  },

  // === Orders ===
  orders: {
    getAll(params = {}) {
      const query = api.buildQuery(params);
      return api.request(`/orders?${query}`);
    },
    getById(id) {
      return api.request(`/orders/${id}`);
    },
    getStatuses() {
      return api.request('/orders/statuses');
    }
  },

  // === Statistics ===
  statistics: {
    getOverview() {
      return api.request('/statistics/overview');
    },
    getRevenueByCustomer(limit = 20) {
      return api.request(`/statistics/revenue-by-customer?limit=${limit}`);
    },
    getRevenueByTime(groupBy = 'month') {
      return api.request(`/statistics/revenue-by-time?groupBy=${groupBy}`);
    },
    getRevenueByProduct(groupBy = 'productLine', limit = 20) {
      return api.request(`/statistics/revenue-by-product?groupBy=${groupBy}&limit=${limit}`);
    },
    getRevenueByCountry() {
      return api.request('/statistics/revenue-by-country');
    },
    getPivotData() {
      return api.request('/statistics/pivot');
    },
    getTopCustomers(limit = 10) {
      return api.request(`/statistics/top-customers?limit=${limit}`);
    },
    getTopProducts(limit = 10, sortBy = 'revenue') {
      return api.request(`/statistics/top-products?limit=${limit}&sortBy=${sortBy}`);
    },
    getOrderStatus() {
      return api.request('/statistics/order-status');
    }
  },

  // === Chatbot ===
  chatbot: {
    query(message) {
      return api.request('/chatbot/query', {
        method: 'POST',
        body: JSON.stringify({ message })
      });
    },
    getSuggestions() {
      return api.request('/chatbot/suggestions');
    }
  }
};

// Utility functions
const utils = {
  formatCurrency(value) {
    const num = parseFloat(value) || 0;
    return '$' + num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  },

  formatNumber(value) {
    return (parseFloat(value) || 0).toLocaleString('en-US');
  },

  formatDate(dateStr) {
    if (!dateStr) return '—';
    const d = new Date(dateStr);
    return d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
  },

  getStatusBadge(status) {
    const classes = {
      'Shipped': 'badge-shipped',
      'Resolved': 'badge-resolved',
      'Cancelled': 'badge-cancelled',
      'Disputed': 'badge-disputed',
      'In Process': 'badge-processing',
      'On Hold': 'badge-hold'
    };
    return `<span class="badge ${classes[status] || 'badge-processing'}">${status}</span>`;
  },

  // Chart color palette
  chartColors: [
    'rgba(139, 92, 246, 0.8)',   // purple
    'rgba(59, 130, 246, 0.8)',   // blue
    'rgba(20, 184, 166, 0.8)',   // teal
    'rgba(236, 72, 153, 0.8)',   // pink
    'rgba(245, 158, 11, 0.8)',   // amber
    'rgba(34, 197, 94, 0.8)',    // green
    'rgba(239, 68, 68, 0.8)',    // red
    'rgba(168, 85, 247, 0.8)',   // violet
    'rgba(6, 182, 212, 0.8)',    // cyan
    'rgba(249, 115, 22, 0.8)',   // orange
    'rgba(132, 204, 22, 0.8)',   // lime
    'rgba(244, 63, 94, 0.8)',    // rose
    'rgba(99, 102, 241, 0.8)',   // indigo
    'rgba(45, 212, 191, 0.8)',   // teal2
    'rgba(251, 191, 36, 0.8)',   // yellow
  ],

  chartColorsBorder: [
    'rgba(139, 92, 246, 1)',
    'rgba(59, 130, 246, 1)',
    'rgba(20, 184, 166, 1)',
    'rgba(236, 72, 153, 1)',
    'rgba(245, 158, 11, 1)',
    'rgba(34, 197, 94, 1)',
    'rgba(239, 68, 68, 1)',
    'rgba(168, 85, 247, 1)',
    'rgba(6, 182, 212, 1)',
    'rgba(249, 115, 22, 1)',
  ],

  // Chart.js default options for dark theme
  chartDefaults: {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: {
          color: '#94a3b8',
          font: { family: 'Segoe UI', size: 12 },
          padding: 16
        }
      },
      tooltip: {
        backgroundColor: 'rgba(17, 24, 39, 0.95)',
        titleColor: '#f1f5f9',
        bodyColor: '#94a3b8',
        borderColor: 'rgba(255,255,255,0.1)',
        borderWidth: 1,
        padding: 12,
        cornerRadius: 8,
        titleFont: { family: 'Segoe UI', weight: '600' },
        bodyFont: { family: 'Segoe UI' },
        callbacks: {}
      }
    },
    scales: {
      x: {
        ticks: { color: '#64748b', font: { family: 'Segoe UI', size: 11 } },
        grid: { color: 'rgba(255,255,255,0.04)' },
        border: { color: 'rgba(255,255,255,0.08)' }
      },
      y: {
        ticks: { color: '#64748b', font: { family: 'Segoe UI', size: 11 } },
        grid: { color: 'rgba(255,255,255,0.04)' },
        border: { color: 'rgba(255,255,255,0.08)' }
      }
    }
  },

  // Deep merge for chart options
  mergeDeep(target, source) {
    const output = { ...target };
    for (const key of Object.keys(source)) {
      if (source[key] instanceof Object && key in target && target[key] instanceof Object) {
        output[key] = this.mergeDeep(target[key], source[key]);
      } else {
        output[key] = source[key];
      }
    }
    return output;
  }
};
