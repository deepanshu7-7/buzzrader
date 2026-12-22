'use client';

import React, { useState, useEffect } from 'react';
import AppLayout from '@/components/AppLayout';
import { useAuth } from '@/lib/AuthContext';
import { api } from '@/lib/api';
import { Invoice, Customer, Project, Product, LineItem } from '@/lib/types';
import {
  Receipt,
  Plus,
  Search,
  Filter,
  CreditCard,
  CheckCircle2,
  AlertTriangle,
  Clock,
  X,
  FileText,
  DollarSign,
  Printer,
  Download,
  Share2,
  Send,
} from 'lucide-react';

export default function InvoicesPage() {
  const { activeBusiness } = useAuth();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');

  // Modals
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [paymentModalInvoice, setPaymentModalInvoice] = useState<Invoice | null>(null);
  const [viewInvoiceModal, setViewInvoiceModal] = useState<Invoice | null>(null);

  // Form states
  const [selectedCustomer, setSelectedCustomer] = useState<number | ''>('');
  const [selectedProject, setSelectedProject] = useState<number | ''>('');
  const [invoiceDate, setInvoiceDate] = useState(new Date().toISOString().split('T')[0]);
  const [dueDate, setDueDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 15);
    return d.toISOString().split('T')[0];
  });
  const [discount, setDiscount] = useState<number>(0);
  const [notes, setNotes] = useState('');

  // Payment Form states
  const [paymentAmount, setPaymentAmount] = useState<number>(0);
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().split('T')[0]);
  const [paymentMode, setPaymentMode] = useState<'upi' | 'bank_transfer' | 'cheque' | 'cash'>('bank_transfer');
  const [paymentRef, setPaymentRef] = useState('');

  // Line items
  const [items, setItems] = useState<LineItem[]>([
    { description: 'Contract Works RA Bill', quantity: 1, unit: 'job', unit_price: 50000, tax_rate: 18, tax_amount: 9000, total_amount: 59000 }
  ]);

  const fetchInvoices = async () => {
    try {
      setLoading(true);
      const res = await api.listInvoices({
        status: statusFilter || undefined,
      });
      setInvoices(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeBusiness) {
      fetchInvoices();
      api.listCustomers().then(setCustomers).catch(() => {});
      api.listProjects().then(setProjects).catch(() => {});
    }
  }, [activeBusiness, statusFilter]);

  const handleCreateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomer) {
      alert('Please select a customer.');
      return;
    }

    try {
      await api.createInvoice({
        customer_id: Number(selectedCustomer),
        project_id: selectedProject ? Number(selectedProject) : undefined,
        date: invoiceDate,
        due_date: dueDate,
        discount: Number(discount),
        notes,
        items,
      });
      setCreateModalOpen(false);
      fetchInvoices();
    } catch (err: any) {
      alert(err.message || 'Failed to create invoice');
    }
  };

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentModalInvoice) return;

    try {
      await api.recordPayment(paymentModalInvoice.id, {
        invoice_id: paymentModalInvoice.id,
        amount: Number(paymentAmount),
        payment_date: paymentDate,
        payment_mode: paymentMode,
        reference_number: paymentRef,
      });
      setPaymentModalInvoice(null);
      setPaymentAmount(0);
      setPaymentRef('');
      fetchInvoices();
    } catch (err: any) {
      alert(err.message || 'Payment recording failed');
    }
  };

  const handleShareWhatsApp = (inv: Invoice) => {
    const balance = inv.grand_total - inv.amount_paid;
    const msg = [
      `*TAX INVOICE - ${activeBusiness?.name || 'BizRadar'}*`,
      `---------------------------------`,
      `*Invoice No:* ${inv.invoice_number}`,
      `*Customer:* ${inv.customer_name}`,
      `*Date:* ${inv.date}`,
      `*Due Date:* ${inv.due_date}`,
      `*Grand Total:* Rs. ${inv.grand_total.toLocaleString('en-IN')}`,
      `*Amount Paid:* Rs. ${inv.amount_paid.toLocaleString('en-IN')}`,
      balance > 0 ? `*Pending Balance:* Rs. ${balance.toLocaleString('en-IN')}` : `*Payment Status:* ALL CLEAR (PAID)`,
      `---------------------------------`,
      `GSTIN: ${activeBusiness?.gstin || 'Not Provided'}`,
      `Thank you for your business!`
    ].join('\n');

    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank');
  };

  const handleExportCSV = () => {
    if (invoices.length === 0) {
      alert('No invoices to export.');
      return;
    }
    const headers = ['Invoice Number', 'Customer', 'Date', 'Due Date', 'Subtotal', 'GST Total', 'Grand Total', 'Amount Paid', 'Balance', 'Status'];
    const rows = invoices.map(i => [
      `"${i.invoice_number}"`,
      `"${i.customer_name || ''}"`,
      `"${i.date}"`,
      `"${i.due_date}"`,
      i.subtotal,
      i.tax_total,
      i.grand_total,
      i.amount_paid,
      i.grand_total - i.amount_paid,
      `"${i.payment_status}"`
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `BizRadar_Invoices_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                Invoices & GST Billing
              </h1>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400">
                {invoices.length} Invoices
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Indian GST compliant tax invoices, receivables tracking, and instant payment settlement logs.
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
              onClick={() => setCreateModalOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md shadow-indigo-600/30 flex items-center gap-1.5 self-start sm:self-auto transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Generate Tax Invoice</span>
            </button>
          </div>
        </div>

        {/* Status filter tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {[
            { id: '', label: 'All Invoices' },
            { id: 'paid', label: 'Paid' },
            { id: 'partially_paid', label: 'Partially Paid' },
            { id: 'unpaid', label: 'Unpaid' },
            { id: 'overdue', label: 'Overdue' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${
                statusFilter === tab.id
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-xs'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800 hover:border-slate-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Invoice Table */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 font-bold uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-4">Invoice #</th>
                  <th className="px-6 py-4">Customer & Project</th>
                  <th className="px-6 py-4">Issue & Due Date</th>
                  <th className="px-6 py-4">Grand Total</th>
                  <th className="px-6 py-4">Amount Paid</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
                {invoices.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-slate-400">
                      No invoices recorded matching criteria.
                    </td>
                  </tr>
                ) : (
                  invoices.map((inv) => {
                    const balance = inv.grand_total - inv.amount_paid;
                    return (
                      <tr key={inv.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="px-6 py-4">
                          <button
                            onClick={() => setViewInvoiceModal(inv)}
                            className="font-mono font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
                          >
                            {inv.invoice_number}
                          </button>
                        </td>
                        <td className="px-6 py-4">
                          <p className="font-bold text-slate-900 dark:text-white">{inv.customer_name || 'Client'}</p>
                          {inv.project_title && (
                            <p className="text-[11px] text-slate-400 truncate max-w-xs">{inv.project_title}</p>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-slate-700 dark:text-slate-300">{inv.date}</p>
                          <p className={`text-[10px] ${inv.payment_status === 'overdue' ? 'text-rose-600 font-bold' : 'text-slate-400'}`}>
                            Due: {inv.due_date}
                          </p>
                        </td>
                        <td className="px-6 py-4">
                          <span className="font-black text-slate-900 dark:text-white text-sm">
                            ₹{inv.grand_total.toLocaleString('en-IN')}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                            ₹{inv.amount_paid.toLocaleString('en-IN')}
                          </span>
                          {balance > 0 && (
                            <p className="text-[10px] text-rose-500 font-semibold">
                              Pending: ₹{balance.toLocaleString('en-IN')}
                            </p>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            inv.payment_status === 'paid'
                              ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400'
                              : inv.payment_status === 'partially_paid'
                              ? 'bg-blue-100 dark:bg-blue-950 text-blue-700'
                              : inv.payment_status === 'overdue'
                              ? 'bg-rose-100 dark:bg-rose-950 text-rose-700'
                              : 'bg-amber-100 dark:bg-amber-950 text-amber-700'
                          }`}>
                            {inv.payment_status.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            {balance > 0 && (
                              <button
                                onClick={() => {
                                  setPaymentModalInvoice(inv);
                                  setPaymentAmount(balance);
                                }}
                                className="px-2.5 py-1 rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-bold text-[11px] hover:bg-emerald-100 transition-colors flex items-center gap-1"
                              >
                                <DollarSign className="w-3.5 h-3.5" />
                                <span>Record Payment</span>
                              </button>
                            )}
                            <button
                              onClick={() => handleShareWhatsApp(inv)}
                              title="Share Tax Invoice on WhatsApp"
                              className="p-1.5 rounded-xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100 transition-colors"
                            >
                              <Share2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => setViewInvoiceModal(inv)}
                              className="px-2.5 py-1 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-[11px] font-semibold hover:bg-slate-100 flex items-center gap-1"
                            >
                              <Printer className="w-3.5 h-3.5 text-slate-400" />
                              <span>View / Print</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Record Payment Modal */}
        {paymentModalInvoice && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
            <div className="bg-white dark:bg-slate-900 w-full max-w-sm rounded-3xl p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                  Record Customer Payment
                </h3>
                <button onClick={() => setPaymentModalInvoice(null)} className="text-slate-400 hover:text-slate-600">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleRecordPayment} className="mt-4 space-y-3.5">
                <div>
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    {paymentModalInvoice.invoice_number}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Client: {paymentModalInvoice.customer_name} &bull; Outstanding: ₹{(paymentModalInvoice.grand_total - paymentModalInvoice.amount_paid).toLocaleString('en-IN')}
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">Payment Amount (₹) *</label>
                  <input
                    required
                    type="number"
                    step="any"
                    value={paymentAmount}
                    onChange={(e) => setPaymentAmount(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-black text-indigo-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">Payment Mode</label>
                  <select
                    value={paymentMode}
                    onChange={(e: any) => setPaymentMode(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold"
                  >
                    <option value="upi">UPI (Instant VPA / QR)</option>
                    <option value="bank_transfer">Bank Transfer (NEFT / RTGS / IMPS)</option>
                    <option value="cheque">Cheque</option>
                    <option value="cash">Cash</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">UTR / Transaction Reference</label>
                  <input
                    type="text"
                    placeholder="e.g. HDFC00998822 or UPI/283918"
                    value={paymentRef}
                    onChange={(e) => setPaymentRef(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono"
                  />
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentModalInvoice(null)}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs"
                  >
                    Confirm Settlement
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* View / Print Invoice Modal */}
        {viewInvoiceModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
            <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-3xl p-8 shadow-2xl border border-slate-200 dark:border-slate-800 max-h-[90vh] overflow-y-auto">
              <div className="flex items-start justify-between pb-6 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-2xl font-black text-slate-900 dark:text-white">TAX INVOICE</h2>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 dark:bg-indigo-950 text-indigo-600 uppercase">
                      GST COMPLIANT
                    </span>
                  </div>
                  <p className="text-xs font-mono text-slate-500 mt-1">Invoice No: {viewInvoiceModal.invoice_number}</p>
                </div>
                <button onClick={() => setViewInvoiceModal(null)} className="text-slate-400 hover:text-slate-600">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Billed By & Billed To */}
              <div className="grid grid-cols-2 gap-6 my-6 text-xs">
                <div>
                  <p className="font-bold text-slate-400 uppercase text-[10px]">Issued By:</p>
                  <p className="font-black text-sm text-slate-900 dark:text-white mt-1">{activeBusiness?.name}</p>
                  <p className="text-slate-500">{activeBusiness?.address}, {activeBusiness?.city}</p>
                  <p className="text-slate-500 font-mono mt-0.5">GSTIN: {activeBusiness?.gstin || 'Not Provided'}</p>
                </div>
                <div>
                  <p className="font-bold text-slate-400 uppercase text-[10px]">Billed To:</p>
                  <p className="font-black text-sm text-slate-900 dark:text-white mt-1">{viewInvoiceModal.customer_name}</p>
                  <p className="text-slate-500">Date: {viewInvoiceModal.date}</p>
                  <p className="text-slate-500">Due: {viewInvoiceModal.due_date}</p>
                </div>
              </div>

              {/* Items */}
              <div className="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden mb-6">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50 dark:bg-slate-800/80 font-bold border-b border-slate-200 dark:border-slate-800 text-slate-500">
                    <tr>
                      <th className="p-3">Description</th>
                      <th className="p-3">Qty</th>
                      <th className="p-3">Rate</th>
                      <th className="p-3">GST Rate</th>
                      <th className="p-3 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
                    {viewInvoiceModal.items?.map((it: any, i: number) => (
                      <tr key={i}>
                        <td className="p-3 font-semibold">{it.description}</td>
                        <td className="p-3">{it.quantity} {it.unit}</td>
                        <td className="p-3">₹{it.unit_price?.toLocaleString('en-IN')}</td>
                        <td className="p-3">{it.tax_rate}%</td>
                        <td className="p-3 text-right font-bold">₹{it.total_amount?.toLocaleString('en-IN')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Summary */}
              <div className="flex justify-between items-start text-xs border-t border-slate-200 dark:border-slate-800 pt-4">
                <div>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                    viewInvoiceModal.payment_status === 'paid'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}>
                    Payment Status: {viewInvoiceModal.payment_status}
                  </span>
                </div>
                <div className="w-64 space-y-1.5">
                  <div className="flex justify-between text-slate-500">
                    <span>Taxable Value:</span>
                    <span>₹{viewInvoiceModal.subtotal?.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>GST (CGST+SGST / IGST):</span>
                    <span>₹{viewInvoiceModal.tax_total?.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-sm font-black text-slate-900 dark:text-white pt-2 border-t border-slate-200 dark:border-slate-800">
                    <span>Total Payable:</span>
                    <span>₹{viewInvoiceModal.grand_total?.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-xs text-emerald-600 font-bold pt-1">
                    <span>Amount Received:</span>
                    <span>₹{viewInvoiceModal.amount_paid?.toLocaleString('en-IN')}</span>
                  </div>
                </div>
              </div>

              {/* Actions Footer */}
              <div className="flex items-center justify-between pt-6 border-t border-slate-200 dark:border-slate-800 mt-6">
                <button
                  type="button"
                  onClick={() => setViewInvoiceModal(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  Close
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleShareWhatsApp(viewInvoiceModal)}
                    className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm"
                  >
                    <Share2 className="w-4 h-4" />
                    <span>WhatsApp Invoice</span>
                  </button>
                  <button
                    type="button"
                    onClick={handlePrint}
                    className="px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold text-xs flex items-center gap-1.5 shadow-sm"
                  >
                    <Printer className="w-4 h-4" />
                    <span>Print / Save PDF</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
