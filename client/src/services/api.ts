const API_BASE_URL = 'http://localhost:5000/api';

// Get token from localStorage
const getToken = (): string | null => {
  return localStorage.getItem('token');
};

// Base fetch wrapper with auth
const fetchWithAuth = async (endpoint: string, options: RequestInit = {}): Promise<Response> => {
  const token = getToken();
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  return response;
};

// Generic API response handler
const handleResponse = async <T>(response: Response): Promise<T> => {
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'An error occurred');
  }
  return data;
};

// ============= AUTH API =============
export const authAPI = {
  register: async (login_id: string, email: string, password: string, name: string, mobile?: string, role?: string) => {
    const response = await fetchWithAuth('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ login_id, email, password, name, mobile, role }),
    });
    return handleResponse<{ success: boolean; data: { token: string; user: any } }>(response);
  },

  login: async (login_id: string, password: string) => {
    const response = await fetchWithAuth('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ login_id, password }),
    });
    return handleResponse<{ success: boolean; data: { token: string; user: any } }>(response);
  },

  getMe: async () => {
    const response = await fetchWithAuth('/auth/me');
    return handleResponse<{ success: boolean; data: any }>(response);
  },

  requestOTP: async (email: string) => {
    const response = await fetchWithAuth('/auth/request-otp', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
    return handleResponse<{ success: boolean; message: string; data?: { otp: string } }>(response);
  },

  verifyOTP: async (email: string, otp: string) => {
    const response = await fetchWithAuth('/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ email, otp }),
    });
    return handleResponse<{ success: boolean; message: string }>(response);
  },

  resetPassword: async (email: string, otp: string, newPassword: string) => {
    const response = await fetchWithAuth('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ email, otp, newPassword }),
    });
    return handleResponse<{ success: boolean; message: string }>(response);
  },

  updateProfile: async (data: { name?: string; mobile?: string }) => {
    const response = await fetchWithAuth('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    return handleResponse<{ success: boolean; data: any; message: string }>(response);
  },

  changePassword: async (currentPassword: string, newPassword: string) => {
    const response = await fetchWithAuth('/auth/change-password', {
      method: 'PUT',
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    return handleResponse<{ success: boolean; message: string }>(response);
  },
};

// ============= DASHBOARD API =============
export const dashboardAPI = {
  getStats: async () => {
    const response = await fetchWithAuth('/dashboard/stats');
    return handleResponse<{ success: boolean; data: any }>(response);
  },

  getOperations: async (type?: string, status?: string) => {
    const params = new URLSearchParams();
    if (type) params.append('type', type);
    if (status) params.append('status', status);
    const response = await fetchWithAuth(`/dashboard/operations?${params}`);
    return handleResponse<{ success: boolean; data: any[] }>(response);
  },

  getStockMovement: async (days: number = 7) => {
    const response = await fetchWithAuth(`/dashboard/stock-movement?days=${days}`);
    return handleResponse<{ success: boolean; data: Array<{ name: string; date: string; incoming: number; outgoing: number }> }>(response);
  },

  getInventoryByCategory: async () => {
    const response = await fetchWithAuth('/dashboard/inventory-by-category');
    return handleResponse<{ success: boolean; data: Array<{ name: string; value: number; productCount: number }> }>(response);
  },
};

// ============= PRODUCTS API =============
export const productsAPI = {
  getAll: async (page = 1, limit = 50, search?: string, category?: string) => {
    const params = new URLSearchParams({ page: String(page), limit: String(limit) });
    if (search) params.append('search', search);
    if (category) params.append('category', category);
    const response = await fetchWithAuth(`/products?${params}`);
    return handleResponse<{ success: boolean; data: { products: any[]; pagination: any } }>(response);
  },

  getById: async (id: number) => {
    const response = await fetchWithAuth(`/products/${id}`);
    return handleResponse<{ success: boolean; data: any }>(response);
  },

  create: async (product: {
    name: string;
    sku: string;
    category?: string;
    unit_of_measure?: string;
    per_unit_cost?: number;
    reorder_level?: number;
  }) => {
    const response = await fetchWithAuth('/products', {
      method: 'POST',
      body: JSON.stringify(product),
    });
    return handleResponse<{ success: boolean; data: any; message: string }>(response);
  },

  update: async (id: number, product: Partial<{
    name: string;
    category: string;
    unit_of_measure: string;
    per_unit_cost: number;
    reorder_level: number;
  }>) => {
    const response = await fetchWithAuth(`/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(product),
    });
    return handleResponse<{ success: boolean; data: any; message: string }>(response);
  },

  delete: async (id: number) => {
    const response = await fetchWithAuth(`/products/${id}`, {
      method: 'DELETE',
    });
    return handleResponse<{ success: boolean; message: string }>(response);
  },

  getStock: async (id: number) => {
    const response = await fetchWithAuth(`/products/${id}/stock`);
    return handleResponse<{ success: boolean; data: any[] }>(response);
  },

  getCategories: async () => {
    const response = await fetchWithAuth('/products/categories');
    return handleResponse<{ success: boolean; data: string[] }>(response);
  },
};

// ============= OPERATIONS API =============
export const operationsAPI = {
  getAll: async (type?: string, status?: string, search?: string, page = 1, limit = 50) => {
    const params = new URLSearchParams({ page: String(page), limit: String(limit) });
    if (type) params.append('type', type);
    if (status) params.append('status', status);
    if (search) params.append('search', search);
    const response = await fetchWithAuth(`/operations?${params}`);
    return handleResponse<{ success: boolean; data: any[] }>(response);
  },

  getById: async (id: number) => {
    const response = await fetchWithAuth(`/operations/${id}`);
    return handleResponse<{ success: boolean; data: any }>(response);
  },

  create: async (operation: {
    type: 'receipt' | 'delivery' | 'transfer' | 'adjustment';
    products: { product_id: number; quantity: number }[];
    from_location_id?: number;
    to_location_id?: number;
    contact?: string;
    responsible?: string;
    schedule_date?: string;
  }) => {
    const response = await fetchWithAuth('/operations', {
      method: 'POST',
      body: JSON.stringify(operation),
    });
    return handleResponse<{ success: boolean; data: any; message: string }>(response);
  },

  update: async (id: number, data: {
    contact?: string;
    responsible?: string;
    schedule_date?: string;
    status?: string;
  }) => {
    const response = await fetchWithAuth(`/operations/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    return handleResponse<{ success: boolean; data: any; message: string }>(response);
  },

  validate: async (id: number) => {
    const response = await fetchWithAuth(`/operations/${id}/validate`, {
      method: 'POST',
    });
    return handleResponse<{ success: boolean; data: any; message: string }>(response);
  },

  cancel: async (id: number) => {
    const response = await fetchWithAuth(`/operations/${id}/cancel`, {
      method: 'POST',
    });
    return handleResponse<{ success: boolean; data: any; message: string }>(response);
  },

  getMoveHistory: async (search?: string, page = 1, limit = 50) => {
    const params = new URLSearchParams({ page: String(page), limit: String(limit) });
    if (search) params.append('search', search);
    const response = await fetchWithAuth(`/operations/move-history?${params}`);
    return handleResponse<{ success: boolean; data: any[] }>(response);
  },
};

// ============= WAREHOUSES API =============
export const warehousesAPI = {
  getAll: async () => {
    const response = await fetchWithAuth('/warehouses');
    return handleResponse<{ success: boolean; data: any[] }>(response);
  },

  getById: async (id: number) => {
    const response = await fetchWithAuth(`/warehouses/${id}`);
    return handleResponse<{ success: boolean; data: any }>(response);
  },

  create: async (warehouse: { name: string; short_code: string; address?: string }) => {
    const response = await fetchWithAuth('/warehouses', {
      method: 'POST',
      body: JSON.stringify(warehouse),
    });
    return handleResponse<{ success: boolean; data: any; message: string }>(response);
  },

  update: async (id: number, data: { name?: string; address?: string }) => {
    const response = await fetchWithAuth(`/warehouses/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    return handleResponse<{ success: boolean; data: any; message: string }>(response);
  },

  getLocations: async (warehouseId: number) => {
    const response = await fetchWithAuth(`/warehouses/${warehouseId}/locations`);
    return handleResponse<{ success: boolean; data: any[] }>(response);
  },

  createLocation: async (warehouseId: number, name: string) => {
    const response = await fetchWithAuth(`/warehouses/${warehouseId}/locations`, {
      method: 'POST',
      body: JSON.stringify({ name }),
    });
    return handleResponse<{ success: boolean; data: any; message: string }>(response);
  },
};

// ============= STOCK API =============
export const stockAPI = {
  getAll: async (warehouse_id?: number, location_id?: number, low_stock?: boolean) => {
    const params = new URLSearchParams();
    if (warehouse_id) params.append('warehouse_id', String(warehouse_id));
    if (location_id) params.append('location_id', String(location_id));
    if (low_stock) params.append('low_stock', 'true');
    const response = await fetchWithAuth(`/stock?${params}`);
    return handleResponse<{ success: boolean; data: any[] }>(response);
  },

  update: async (id: number, quantity_on_hand: number) => {
    const response = await fetchWithAuth(`/stock/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ quantity_on_hand }),
    });
    return handleResponse<{ success: boolean; data: any; message: string }>(response);
  },

  getAlerts: async () => {
    const response = await fetchWithAuth('/stock/alerts');
    return handleResponse<{ success: boolean; data: any[] }>(response);
  },
};

export default {
  auth: authAPI,
  dashboard: dashboardAPI,
  products: productsAPI,
  operations: operationsAPI,
  warehouses: warehousesAPI,
  stock: stockAPI,
};
