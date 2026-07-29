import {
  Product,
  Project,
  ElectronicComponent,
  CompatibilityRule,
  CategoryInfo,
  Order,
  MediaAsset,
  PlatformSettings,
} from '../types';

async function fetchJson<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, options);
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || 'Network error');
  }
  return res.json();
}

export const api = {
  customerAuthRegister: (payload: { email: string; password: string; name?: string }) =>
    fetchJson<{ success: boolean; message: string; requiresVerification?: boolean; user: { id: string; name: string; email: string }; verificationToken?: string }>('/api/customer/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  customerAuthLogin: (payload: { email: string; password: string }) =>
    fetchJson<{ success: boolean; message: string; requiresVerification?: boolean; user: { id: string; name: string; email: string }; verificationToken?: string }>('/api/customer/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  customerAuthRequestVerification: (payload: { email: string }) =>
    fetchJson<{ success: boolean; message: string; verificationToken?: string }>('/api/customer/auth/request-verification', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  customerAuthVerifyEmail: (payload: { email?: string; token: string }) =>
    fetchJson<{ success: boolean; message: string }>('/api/customer/auth/verify-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  customerAuthForgotPassword: (payload: { email: string }) =>
    fetchJson<{ success: boolean; message: string; resetToken?: string }>('/api/customer/auth/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  customerAuthResetPassword: (payload: { token: string; newPassword: string }) =>
    fetchJson<{ success: boolean; message: string }>('/api/customer/auth/reset-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  getCustomerProfile: (customerId: string) =>
    fetchJson<{ success: boolean; customer: any }>('/api/customer/profile?customerId=' + encodeURIComponent(customerId)),
  updateCustomerProfile: (payload: { customerId: string; [key: string]: any }) =>
    fetchJson<{ success: boolean; customer: any }>('/api/customer/profile', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  getCustomerOrders: (customerId: string) =>
    fetchJson<{ success: boolean; orders: Order[] }>('/api/customer/orders?customerId=' + encodeURIComponent(customerId)),

  // Settings
  getSettings: () => fetchJson<PlatformSettings>('/api/settings'),
  updateSettings: (settings: Partial<PlatformSettings>) =>
    fetchJson<PlatformSettings>('/api/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings),
    }),

  // Products
  getProducts: (params?: { category?: string; search?: string; visibility?: string }) => {
    const query = new URLSearchParams();
    if (params?.category) query.append('category', params.category);
    if (params?.search) query.append('search', params.search);
    if (params?.visibility) query.append('visibility', params.visibility);
    return fetchJson<Product[]>(`/api/products?${query.toString()}`);
  },
  getProductById: (id: string) => fetchJson<Product>(`/api/products/${id}`),
  createProduct: (data: Partial<Product>) =>
    fetchJson<Product>('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }),
  updateProduct: (id: string, data: Partial<Product>) =>
    fetchJson<Product>(`/api/products/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }),
  deleteProduct: (id: string) =>
    fetchJson<{ success: boolean; id: string }>(`/api/products/${id}`, {
      method: 'DELETE',
    }),
  duplicateProduct: (id: string) =>
    fetchJson<Product>(`/api/products/${id}/duplicate`, { method: 'POST' }),

  // Projects
  getProjects: (params?: { category?: string; search?: string; difficulty?: string }) => {
    const query = new URLSearchParams();
    if (params?.category) query.append('category', params.category);
    if (params?.search) query.append('search', params.search);
    if (params?.difficulty) query.append('difficulty', params.difficulty);
    return fetchJson<Project[]>(`/api/projects?${query.toString()}`);
  },
  getProjectById: (id: string) => fetchJson<Project>(`/api/projects/${id}`),
  createProject: (data: Partial<Project>) =>
    fetchJson<Project>('/api/projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }),
  updateProject: (id: string, data: Partial<Project>) =>
    fetchJson<Project>(`/api/projects/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }),
  deleteProject: (id: string) =>
    fetchJson<{ success: boolean; id: string }>(`/api/projects/${id}`, {
      method: 'DELETE',
    }),
  duplicateProject: (id: string) =>
    fetchJson<Project>(`/api/projects/${id}/duplicate`, { method: 'POST' }),

  // Project Stage Manager
  addProjectStage: (projectId: string, stageData: any) =>
    fetchJson<Project>(`/api/projects/${projectId}/stages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(stageData),
    }),
  deleteProjectStage: (projectId: string, stageId: string) =>
    fetchJson<Project>(`/api/projects/${projectId}/stages/${stageId}`, {
      method: 'DELETE',
    }),

  // Components & Compatibility
  getComponents: () => fetchJson<ElectronicComponent[]>('/api/components'),
  createComponent: (data: Partial<ElectronicComponent>) =>
    fetchJson<ElectronicComponent>('/api/components', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }),
  updateComponent: (id: string, data: Partial<ElectronicComponent>) =>
    fetchJson<ElectronicComponent>(`/api/components/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }),
  deleteComponent: (id: string) =>
    fetchJson<{ success: boolean; id: string }>(`/api/components/${id}`, {
      method: 'DELETE',
    }),

  getCompatibilityRules: () => fetchJson<CompatibilityRule[]>('/api/compatibility-rules'),
  createCompatibilityRule: (data: Partial<CompatibilityRule>) =>
    fetchJson<CompatibilityRule>('/api/compatibility-rules', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }),
  deleteCompatibilityRule: (id: string) =>
    fetchJson<{ success: boolean; id: string }>(`/api/compatibility-rules/${id}`, {
      method: 'DELETE',
    }),

  // Categories
  getCategories: () => fetchJson<CategoryInfo[]>('/api/categories'),
  createCategory: (data: Partial<CategoryInfo>) =>
    fetchJson<CategoryInfo>('/api/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }),
  updateCategory: (id: string, data: Partial<CategoryInfo>) =>
    fetchJson<CategoryInfo>(`/api/categories/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }),
  deleteCategory: (id: string) =>
    fetchJson<{ success: boolean; id: string }>(`/api/categories/${id}`, {
      method: 'DELETE',
    }),

  // Orders
  getOrders: () => fetchJson<Order[]>('/api/orders'),
  getOrderById: (id: string, customerId?: string) => {
    const query = new URLSearchParams();
    if (customerId) query.append('customerId', customerId);
    const suffix = query.toString() ? `?${query.toString()}` : '';
    return fetchJson<Order>(`/api/orders/${encodeURIComponent(id)}${suffix}`);
  },
  createOrder: (orderData: Partial<Order>) =>
    fetchJson<Order>('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderData),
    }),
  updateOrderStatus: (
    id: string,
    statusData: {
      status?: string;
      paymentStatus?: string;
      paymentSubmittedAt?: string;
      paymentReference?: string;
      projectProgressStatus?: string;
      note?: string;
    }
  ) =>
    fetchJson<Order>(`/api/orders/${id}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(statusData),
    }),

  // Media Library
  getMediaAssets: () => fetchJson<MediaAsset[]>('/api/media'),
  uploadMediaAsset: (data: Partial<MediaAsset>) =>
    fetchJson<MediaAsset>('/api/media', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }),
  deleteMediaAsset: (id: string) =>
    fetchJson<{ success: boolean; id: string }>(`/api/media/${id}`, {
      method: 'DELETE',
    }),

  // STEM Builder Compatibility Engine
  checkStemCompatibility: (platformId?: string, selectedComponentIds?: string[]) =>
    fetchJson<{
      isFullyCompatible: boolean;
      warnings: string[];
      suggestions: string[];
      platform?: ElectronicComponent;
      selectedComponents: ElectronicComponent[];
      compatibleProjects: Project[];
    }>('/api/stem-builder/check-compatibility', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ platformId, selectedComponentIds }),
    }),
};
