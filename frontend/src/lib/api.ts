const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  (process.env.NODE_ENV === 'production' ? '/api/v1' : 'http://127.0.0.1:8000/api/v1');

class ApiClient {
  private getHeaders(): HeadersInit {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('bizradar_token');
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const activeBizId = localStorage.getItem('bizradar_active_business_id');
      if (activeBizId) {
        headers['X-Business-ID'] = activeBizId;
      }
    }

    return headers;
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    const headers = { ...this.getHeaders(), ...(options.headers || {}) };

    try {
      const response = await fetch(url, { ...options, headers });

      if (response.status === 401 && typeof window !== 'undefined') {
        // If unauthorized and not already on login/register page
        if (!window.location.pathname.startsWith('/login') && !window.location.pathname.startsWith('/register')) {
          localStorage.removeItem('bizradar_token');
          window.location.href = '/login';
        }
      }

      if (!response.ok) {
        const rawText = await response.text().catch(() => '');
        let errorMessage = `Request failed with status ${response.status}`;
        try {
          const errorData = JSON.parse(rawText);
          errorMessage = errorData.detail || errorMessage;
        } catch {
          if (rawText && rawText.length < 200) {
            errorMessage = `${errorMessage}: ${rawText}`;
          }
        }
        throw new Error(errorMessage);
      }

      return await response.json();
    } catch (err: any) {
      console.error(`API Error on ${endpoint}:`, err);
      throw err;
    }
  }

  // Auth
  async login(payload: any) {
    return this.request<any>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async firebaseLogin(payload: { id_token: string; email: string; full_name?: string; photo_url?: string; uid?: string }) {
    return this.request<any>('/auth/firebase-login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async register(payload: any) {
    return this.request<any>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async getProfile() {
    return this.request<any>('/auth/me');
  }

  async forgotPassword(email: string) {
    return this.request<any>('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  }

  async resetPassword(payload: any) {
    return this.request<any>('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  // Onboarding
  async completeOnboarding(payload: any) {
    return this.request<any>('/onboarding/setup', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  // Businesses
  async listBusinesses() {
    return this.request<any[]>('/businesses/');
  }

  async getCurrentBusiness() {
    return this.request<any>('/businesses/current');
  }

  async updateCurrentBusiness(payload: any) {
    return this.request<any>('/businesses/current', {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  }

  async updateBusinessModules(modules: string[]) {
    return this.request<any>('/businesses/modules', {
      method: 'POST',
      body: JSON.stringify(modules),
    });
  }

  async getTeam() {
    return this.request<any[]>('/businesses/team');
  }

  async inviteTeamMember(payload: any) {
    return this.request<any>('/businesses/team/invite', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  // Customers
  async listCustomers(params?: { search?: string; status?: string; customer_type?: string }) {
    const query = new URLSearchParams(params as any).toString();
    return this.request<any[]>(`/customers/${query ? `?${query}` : ''}`);
  }

  async getCustomer(id: number) {
    return this.request<any>(`/customers/${id}`);
  }

  async getCustomer360(id: number) {
    return this.request<any>(`/customers/${id}/360`);
  }

  async createCustomer(payload: any) {
    return this.request<any>('/customers/', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async updateCustomer(id: number, payload: any) {
    return this.request<any>(`/customers/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  }

  async deleteCustomer(id: number) {
    return this.request<any>(`/customers/${id}`, {
      method: 'DELETE',
    });
  }

  // Products
  async listProducts(params?: { search?: string; type?: string; category?: string; low_stock_only?: boolean }) {
    const query = new URLSearchParams(params as any).toString();
    return this.request<any[]>(`/products/${query ? `?${query}` : ''}`);
  }

  async createProduct(payload: any) {
    return this.request<any>('/products/', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async adjustStock(id: number, adjustment: number) {
    return this.request<any>(`/products/${id}/stock-adjust`, {
      method: 'POST',
      body: JSON.stringify({ adjustment }),
    });
  }

  // Projects
  async listProjects(params?: { search?: string; status?: string; customer_id?: number }) {
    const query = new URLSearchParams(params as any).toString();
    return this.request<any[]>(`/projects/${query ? `?${query}` : ''}`);
  }

  async getProject(id: number) {
    return this.request<any>(`/projects/${id}`);
  }

  async createProject(payload: any) {
    return this.request<any>('/projects/', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async addProjectTask(projectId: number, payload: any) {
    return this.request<any>(`/projects/${projectId}/tasks`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async updateTaskStatus(projectId: number, taskId: number, status: string) {
    return this.request<any>(`/projects/${projectId}/tasks/${taskId}`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
  }

  // Quotations
  async listQuotations(params?: { status?: string; customer_id?: number }) {
    const query = new URLSearchParams(params as any).toString();
    return this.request<any[]>(`/quotations/${query ? `?${query}` : ''}`);
  }

  async createQuotation(payload: any) {
    return this.request<any>('/quotations/', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async convertQuotationToInvoice(id: number) {
    return this.request<any>(`/quotations/${id}/convert-to-invoice`, {
      method: 'POST',
    });
  }

  // Invoices & Payments
  async listInvoices(params?: { status?: string; customer_id?: number; project_id?: number }) {
    const query = new URLSearchParams(params as any).toString();
    return this.request<any[]>(`/invoices/${query ? `?${query}` : ''}`);
  }

  async createInvoice(payload: any) {
    return this.request<any>('/invoices/', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async recordPayment(invoiceId: number, payload: any) {
    return this.request<any>(`/invoices/${invoiceId}/payments`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  // Expenses
  async listExpenses(params?: { category?: string; project_id?: number; supplier_id?: number }) {
    const query = new URLSearchParams(params as any).toString();
    return this.request<any[]>(`/expenses/${query ? `?${query}` : ''}`);
  }

  async createExpense(payload: any) {
    return this.request<any>('/expenses/', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async deleteExpense(id: number) {
    return this.request<any>(`/expenses/${id}`, {
      method: 'DELETE',
    });
  }

  // Suppliers
  async listSuppliers(params?: { search?: string; category?: string }) {
    const query = new URLSearchParams(params as any).toString();
    return this.request<any[]>(`/suppliers/${query ? `?${query}` : ''}`);
  }

  async createSupplier(payload: any) {
    return this.request<any>('/suppliers/', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async deleteSupplier(id: number) {
    return this.request<any>(`/suppliers/${id}`, {
      method: 'DELETE',
    });
  }

  // Market Intelligence (Pillar C)
  async getMarketSummary() {
    return this.request<any>('/market-intel/summary');
  }

  async listCompetitors() {
    return this.request<any[]>('/market-intel/competitors');
  }

  async addCompetitor(payload: any) {
    return this.request<any>('/market-intel/competitors', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async listPriceTracks(category?: string) {
    const query = category ? `?category=${category}` : '';
    return this.request<any[]>(`/market-intel/prices${query}`);
  }

  async addPriceTrack(payload: any) {
    return this.request<any>('/market-intel/prices', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  // Opportunity Intelligence / Government Tenders (Pillar D)
  async listTenders(params?: { category?: string; authority?: string; state?: string; bookmark_filter?: string }) {
    const query = new URLSearchParams(params as any).toString();
    return this.request<any[]>(`/opportunities/tenders${query ? `?${query}` : ''}`);
  }

  async updateTenderAction(tenderId: number, action: string) {
    return this.request<any>(`/opportunities/tenders/${tenderId}/action`, {
      method: 'POST',
      body: JSON.stringify({ action }),
    });
  }

  async getOpportunityMetrics() {
    return this.request<any>('/opportunities/metrics');
  }

  // Business Intelligence Analytics (Pillar B)
  async getDashboardSummary() {
    return this.request<any>('/analytics/dashboard');
  }

  async getProfitMarginReport() {
    return this.request<any>('/analytics/reports/profit-margin');
  }

  // Notifications
  async listNotifications() {
    return this.request<any[]>('/notifications/');
  }

  async markNotificationRead(id: number) {
    return this.request<any>(`/notifications/${id}/read`, {
      method: 'POST',
    });
  }

  async markAllNotificationsRead() {
    return this.request<any>('/notifications/read-all', {
      method: 'POST',
    });
  }
}

export const api = new ApiClient();
