'use client';

import React, { useState, useEffect } from 'react';
import AppLayout from '@/components/AppLayout';
import { useAuth } from '@/lib/AuthContext';
import { api } from '@/lib/api';
import { Customer } from '@/lib/types';
import {
  Users,
  Plus,
  Search,
  Filter,
  Eye,
  Trash2,
  X,
  Phone,
  Mail,
  MapPin,
  Building,
  FileText,
  Briefcase,
  Receipt,
  CheckCircle2,
  Download,
} from 'lucide-react';

export default function CRMPage() {
  const { activeBusiness } = useAuth();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');

  // Modals
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [selected360, setSelected360] = useState<any | null>(null);
  const [loading360, setLoading360] = useState(false);

  // Form State
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('Delhi');
  const [pincode, setPincode] = useState('');
  const [gstin, setGstin] = useState('');
  const [customerType, setCustomerType] = useState<'b2b' | 'b2c' | 'contractor' | 'retail'>('b2b');
  const [notes, setNotes] = useState('');

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const res = await api.listCustomers({
        search: search || undefined,
        status: statusFilter || undefined,
        customer_type: typeFilter || undefined,
      });
      setCustomers(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeBusiness) {
      fetchCustomers();
    }
  }, [activeBusiness, statusFilter, typeFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchCustomers();
  };

  const handleCreateCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createCustomer({
        name,
        phone,
        email,
        address,
        city,
        state,
        pincode,
        gstin,
        customer_type: customerType,
        status: 'active',
        notes,
      });
      setAddModalOpen(false);
      resetForm();
      fetchCustomers();
    } catch (err: any) {
      alert(err.message || 'Failed to create customer');
    }
  };

  const handleOpen360 = async (cust: Customer) => {
    try {
      setLoading360(true);
      setSelected360({ customer: cust });
      const full360 = await api.getCustomer360(cust.id);
      setSelected360(full360);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading360(false);
    }
  };

  const handleDeleteCustomer = async (id: number) => {
    if (confirm('Are you sure you want to delete this customer?')) {
      try {
        await api.deleteCustomer(id);
        fetchCustomers();
      } catch (err: any) {
        alert(err.message || 'Failed to delete customer');
      }
    }
  };

  const resetForm = () => {
    setName('');
    setPhone('');
    setEmail('');
    setAddress('');
    setCity('');
    setPincode('');
    setGstin('');
    setNotes('');
  };

  const handleExportCSV = () => {
    if (customers.length === 0) {
      alert('No customers to export.');
      return;
    }
    const headers = ['Name', 'Type', 'Phone', 'Email', 'City', 'State', 'GSTIN', 'Status'];
    const rows = customers.map(c => [
      `"${c.name}"`,
      `"${c.customer_type}"`,
      `"${c.phone || ''}"`,
      `"${c.email || ''}"`,
      `"${c.city || ''}"`,
      `"${c.state || ''}"`,
      `"${c.gstin || ''}"`,
      `"${c.status}"`
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `BizRadar_Customers_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                Customer Management (CRM)
              </h1>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400">
                {customers.length} Accounts
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Manage accounts, contact directories, project associations, and payment histories.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleExportCSV}
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold flex items-center gap-1.5 transition-all"
            >
              <Download className="w-4 h-4 text-slate-500" />
              <span>Export CSV</span>
            </button>
            <button
              onClick={() => setAddModalOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md shadow-indigo-600/30 flex items-center gap-1.5 self-start sm:self-auto transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Customer</span>
            </button>
          </div>
        </div>

        {/* Filters & Search */}
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col md:flex-row gap-3 items-center justify-between">
          <form onSubmit={handleSearchSubmit} className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by name, phone, city..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </form>

          <div className="flex items-center gap-2 w-full md:w-auto">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200"
            >
              <option value="">All Customer Types</option>
              <option value="b2b">B2B Corporate</option>
              <option value="b2c">B2C Retail</option>
              <option value="contractor">Contractor</option>
              <option value="retail">Retail Store</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200"
            >
              <option value="">All Statuses</option>
              <option value="active">Active</option>
              <option value="lead">Lead</option>
              <option value="archived">Archived</option>
            </select>
          </div>
        </div>

        {/* Customer Table */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 font-bold uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-4">Customer Name</th>
                  <th className="px-6 py-4">Contact Info</th>
                  <th className="px-6 py-4">Location</th>
                  <th className="px-6 py-4">GSTIN</th>
                  <th className="px-6 py-4">Type</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
                {customers.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-slate-400">
                      No customer accounts found. Add your first customer above.
                    </td>
                  </tr>
                ) : (
                  customers.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="px-6 py-4">
                        <p className="font-bold text-slate-900 dark:text-white">{c.name}</p>
                        <p className="text-[11px] text-slate-400">{c.customer_type.toUpperCase()}</p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-slate-800 dark:text-slate-200">{c.phone || '-'}</p>
                        <p className="text-[11px] text-slate-400">{c.email || '-'}</p>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-slate-700 dark:text-slate-300">
                          {c.city ? `${c.city}, ${c.state || ''}` : 'National'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-mono text-[11px] text-slate-600 dark:text-slate-400">
                          {c.gstin || 'Not Registered'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="capitalize px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                          {c.customer_type}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          c.status === 'active'
                            ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400'
                            : 'bg-amber-100 dark:bg-amber-950 text-amber-700'
                        }`}>
                          {c.status.toUpperCase()}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleOpen360(c)}
                            className="p-1.5 rounded-lg text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/60"
                            title="View Customer 360"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteCustomer(c.id)}
                            className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/60"
                            title="Delete Customer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Customer 360 Drawer / Modal */}
        {selected360 && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
            <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-3xl p-6 shadow-2xl border border-slate-200 dark:border-slate-800 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    {selected360.customer?.name}
                  </h3>
                  <p className="text-xs text-slate-500">Customer 360 &bull; Financial and Operations History</p>
                </div>
                <button
                  onClick={() => setSelected360(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {loading360 ? (
                <div className="py-12 text-center text-xs text-slate-400">Loading Customer 360 Metrics...</div>
              ) : (
                <div className="mt-6 space-y-6">
                  {/* Financial Snapshot */}
                  <div className="grid grid-cols-3 gap-3">
                    <div className="p-4 rounded-2xl bg-indigo-50/60 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900">
                      <p className="text-[11px] text-slate-500 font-semibold">Total Billed</p>
                      <p className="text-base font-black text-indigo-700 dark:text-indigo-300 mt-1">
                        ₹{selected360.metrics?.total_billed?.toLocaleString('en-IN') || 0}
                      </p>
                    </div>
                    <div className="p-4 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900">
                      <p className="text-[11px] text-slate-500 font-semibold">Total Paid</p>
                      <p className="text-base font-black text-emerald-700 dark:text-emerald-300 mt-1">
                        ₹{selected360.metrics?.total_paid?.toLocaleString('en-IN') || 0}
                      </p>
                    </div>
                    <div className="p-4 rounded-2xl bg-amber-50/60 dark:bg-amber-950/40 border border-amber-100 dark:border-amber-900">
                      <p className="text-[11px] text-slate-500 font-semibold">Outstanding</p>
                      <p className="text-base font-black text-amber-700 dark:text-amber-300 mt-1">
                        ₹{selected360.metrics?.outstanding_balance?.toLocaleString('en-IN') || 0}
                      </p>
                    </div>
                  </div>

                  {/* Associated Projects */}
                  <div>
                    <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider mb-2">
                      Active Projects ({selected360.projects?.length || 0})
                    </h4>
                    <div className="space-y-2">
                      {selected360.projects?.length === 0 ? (
                        <p className="text-xs text-slate-400">No projects associated with this customer.</p>
                      ) : (
                        selected360.projects?.map((p: any) => (
                          <div key={p.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-between text-xs">
                            <span className="font-semibold text-slate-800 dark:text-slate-200">{p.title}</span>
                            <span className="text-slate-500">Budget: ₹{p.budget?.toLocaleString('en-IN')}</span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Associated Invoices */}
                  <div>
                    <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider mb-2">
                      Invoices Ledger ({selected360.invoices?.length || 0})
                    </h4>
                    <div className="space-y-2">
                      {selected360.invoices?.length === 0 ? (
                        <p className="text-xs text-slate-400">No invoices generated yet.</p>
                      ) : (
                        selected360.invoices?.map((inv: any) => (
                          <div key={inv.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-between text-xs">
                            <span className="font-mono font-bold text-indigo-600">{inv.invoice_number}</span>
                            <span className="font-semibold">₹{inv.grand_total?.toLocaleString('en-IN')}</span>
                            <span className="capitalize px-2 py-0.5 rounded-md bg-white dark:bg-slate-900 text-[10px] font-bold">
                              {inv.payment_status}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Add Customer Modal */}
        {addModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
            <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-3xl p-6 shadow-2xl border border-slate-200 dark:border-slate-800 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Add New Customer
                </h3>
                <button onClick={() => setAddModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateCustomer} className="mt-4 space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold mb-1">Customer / Entity Name *</label>
                  <input
                    required
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Shapoorji Townships Ltd"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Phone</label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98110 00000"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Email</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="billing@client.com"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold mb-1">City</label>
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Mumbai"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Customer Type</label>
                    <select
                      value={customerType}
                      onChange={(e: any) => setCustomerType(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                    >
                      <option value="b2b">B2B Corporate</option>
                      <option value="b2c">B2C Retail</option>
                      <option value="contractor">Subcontractor</option>
                      <option value="retail">Retail Shop</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">GSTIN (Optional, 15 Chars)</label>
                  <input
                    type="text"
                    maxLength={15}
                    value={gstin}
                    onChange={(e) => setGstin(e.target.value.toUpperCase())}
                    placeholder="27AAAAA0000A1Z5"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs uppercase font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">Internal Notes</label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Preferred payment terms, primary point of contact..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  />
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setAddModalOpen(false)}
                    className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md shadow-indigo-600/30"
                  >
                    Save Customer
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
