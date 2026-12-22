export interface User {
  id: number;
  email: string;
  full_name: string;
  phone?: string;
  is_active: boolean;
  is_verified: boolean;
  created_at: string;
}

export interface Business {
  id: number;
  name: string;
  slug: string;
  category: string;
  phone?: string;
  email?: string;
  address?: string;
  city?: string;
  state?: string;
  country: string;
  pincode?: string;
  gstin?: string;
  currency: string;
  plan: string;
  subscription_status: string;
  logo_url?: string;
  created_at: string;
  enabled_modules: string[];
  user_role?: string;
}

export interface Customer {
  id: number;
  business_id: number;
  name: string;
  phone?: string;
  email?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  gstin?: string;
  customer_type: 'b2b' | 'b2c' | 'contractor' | 'retail';
  status: 'active' | 'lead' | 'archived';
  notes?: string;
  created_at: string;
}

export interface Product {
  id: number;
  business_id: number;
  name: string;
  type: 'product' | 'service' | 'material';
  category?: string;
  sku?: string;
  description?: string;
  purchase_price: number;
  selling_price: number;
  unit: string;
  tax_rate: number;
  hsn_sac_code?: string;
  current_stock: number;
  min_stock_alert: number;
  status: 'active' | 'archived';
  created_at: string;
}

export interface ProjectTask {
  id: number;
  project_id: number;
  title: string;
  description?: string;
  assigned_to?: string;
  due_date?: string;
  status: 'pending' | 'in_progress' | 'completed';
  priority: 'low' | 'medium' | 'high';
  created_at: string;
}

export interface Project {
  id: number;
  business_id: number;
  customer_id?: number;
  customer_name?: string;
  title: string;
  description?: string;
  location?: string;
  budget: number;
  start_date?: string;
  expected_completion_date?: string;
  actual_completion_date?: string;
  status: 'planning' | 'in_progress' | 'on_hold' | 'completed' | 'cancelled';
  progress_percent: number;
  created_at: string;
  tasks: ProjectTask[];
}

export interface LineItem {
  id?: number;
  product_id?: number;
  description: string;
  quantity: number;
  unit: string;
  unit_price: number;
  tax_rate: number;
  tax_amount: number;
  total_amount: number;
}

export interface Quotation {
  id: number;
  business_id: number;
  customer_id: number;
  customer_name?: string;
  quotation_number: string;
  date: string;
  expiry_date?: string;
  subtotal: number;
  tax_total: number;
  discount: number;
  grand_total: number;
  status: 'draft' | 'sent' | 'accepted' | 'rejected' | 'converted';
  terms?: string;
  notes?: string;
  created_at: string;
  items: LineItem[];
}

export interface Payment {
  id: number;
  invoice_id: number;
  amount: number;
  payment_date: string;
  payment_mode: 'upi' | 'bank_transfer' | 'cheque' | 'cash' | 'card';
  reference_number?: string;
  notes?: string;
  created_at: string;
}

export interface Invoice {
  id: number;
  business_id: number;
  customer_id: number;
  customer_name?: string;
  project_id?: number;
  project_title?: string;
  invoice_number: string;
  date: string;
  due_date: string;
  subtotal: number;
  tax_total: number;
  discount: number;
  grand_total: number;
  amount_paid: number;
  payment_status: 'paid' | 'partially_paid' | 'unpaid' | 'overdue';
  notes?: string;
  created_at: string;
  items: LineItem[];
  payments: Payment[];
}

export interface Expense {
  id: number;
  business_id: number;
  title: string;
  category: string;
  amount: number;
  date: string;
  payment_mode: string;
  reference_number?: string;
  supplier_id?: number;
  supplier_name?: string;
  project_id?: number;
  project_title?: string;
  tax_deductible: boolean;
  notes?: string;
  created_at: string;
}

export interface Supplier {
  id: number;
  business_id: number;
  name: string;
  contact_person?: string;
  phone?: string;
  email?: string;
  city?: string;
  state?: string;
  gstin?: string;
  category?: string;
  rating: number;
  notes?: string;
  created_at: string;
}

export interface Competitor {
  id: number;
  business_id: number;
  name: string;
  city?: string;
  market_segment?: string;
  pricing_tier: 'budget' | 'mid' | 'premium';
  strengths?: string;
  weaknesses?: string;
  estimated_share?: string;
  website_or_store?: string;
  created_at: string;
}

export interface MarketPriceTrack {
  id: number;
  business_id: number;
  product_name: string;
  category?: string;
  region: string;
  market_avg_price: number;
  market_min_price: number;
  market_max_price: number;
  our_price: number;
  unit: string;
  price_trend: 'increasing' | 'stable' | 'decreasing';
  last_updated: string;
}

export interface GovernmentTender {
  id: number;
  tender_id: string;
  title: string;
  authority: string;
  category: string;
  location_state: string;
  location_city?: string;
  estimated_value: number;
  emd_amount: number;
  submission_deadline: string;
  document_summary?: string;
  eligibility_summary?: string;
  portal_url?: string;
  status: 'active' | 'closed';
  created_at: string;
  match_score?: number;
  bookmark_status?: 'new' | 'saved' | 'applying' | 'dismissed';
}

export interface NotificationItem {
  id: number;
  business_id: number;
  title: string;
  message: string;
  type: 'tender_match' | 'payment_overdue' | 'low_stock' | 'project_deadline' | 'market_alert' | 'info';
  is_read: boolean;
  link?: string;
  created_at: string;
}

export interface DashboardSummary {
  financial: {
    total_revenue: number;
    total_invoiced: number;
    total_expenses: number;
    net_operating_result: number;
    pending_payments: number;
    overdue_invoices_count: number;
    overdue_amount: number;
    profit_margin_pct: number;
  };
  business: {
    total_customers: number;
    active_projects: number;
    completed_projects: number;
    total_projects: number;
  };
  inventory: {
    total_products: number;
    low_stock_count: number;
    low_stock_items: Array<{ id: number; name: string; stock: number; unit: string }>;
  };
  intelligence: {
    available_government_tenders: number;
    saved_opportunities: number;
    competitors_monitored: number;
    market_commodities_tracked: number;
  };
  charts: {
    monthly_performance: Array<{ month: string; revenue: number; expenses: number }>;
    expense_distribution: Array<{ category: string; amount: number }>;
  };
}
