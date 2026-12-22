'use client';

import React, { useState, useEffect } from 'react';
import AppLayout from '@/components/AppLayout';
import { useAuth } from '@/lib/AuthContext';
import { api } from '@/lib/api';
import { Quotation, Customer, Product, LineItem } from '@/lib/types';
import {
  FileSpreadsheet,
  Plus,
  Receipt,
  CheckCircle2,
  X,
  Trash2,
  ArrowRight,
  Sparkles,
  Printer,
  Download,
  Share2,
  Eye,
} from 'lucide-react';

export default function QuotationsPage() {
  const { activeBusiness } = useAuth();
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [viewQuotationModal, setViewQuotationModal] = useState<Quotation | null>(null);
  const [selectedCustomer, setSelectedCustomer] = useState<number | ''>('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [discount, setDiscount] = useState<number>(0);
  const [terms, setTerms] = useState('Standard payment terms: 40% advance, balance on delivery.');
  const [notes, setNotes] = useState('');

  // Line items
  const [items, setItems] = useState<LineItem[]>([
    { description: '', quantity: 1, unit: 'pcs', unit_price: 0, tax_rate: 18, tax_amount: 0, total_amount: 0 }
  ]);

  const fetchQuotations = async () => {
    try {
      setLoading(true);
      const res = await api.listQuotations();
      setQuotations(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeBusiness) {
      fetchQuotations();
      api.listCustomers().then(setCustomers).catch(() => {});
      api.listProducts().then(setProducts).catch(() => {});
    }
  }, [activeBusiness]);

  const handleAddItem = () => {
    setItems((prev) => [
      ...prev,
      { description: '', quantity: 1, unit: 'pcs', unit_price: 0, tax_rate: 18, tax_amount: 0, total_amount: 0 }
    ]);
  };

  const handleRemoveItem = (index: number) => {
    if (items.length > 1) {
      setItems((prev) => prev.filter((_, i) => i !== index));
    }
  };

  const handleItemChange = (index: number, field: keyof LineItem, val: any) => {
    setItems((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: val };

      // Recalculate line total
      const qty = Number(copy[index].quantity) || 0;
      const price = Number(copy[index].unit_price) || 0;
      const taxRate = Number(copy[index].tax_rate) || 0;
      const sub = qty * price;
      const tax = sub * (taxRate / 100);
      copy[index].tax_amount = tax;
      copy[index].total_amount = sub + tax;

      return copy;
    });
  };

  const handleSelectProduct = (index: number, pId: number) => {
    const prod = products.find((p) => p.id === pId);
    if (!prod) return;

    setItems((prev) => {
      const copy = [...prev];
      const qty = copy[index].quantity || 1;
      const sub = qty * prod.selling_price;
      const tax = sub * (prod.tax_rate / 100);

      copy[index] = {
        ...copy[index],
        product_id: prod.id,
        description: prod.name,
        unit: prod.unit,
        unit_price: prod.selling_price,
        tax_rate: prod.tax_rate,
        tax_amount: tax,
        total_amount: sub + tax,
      };
      return copy;
    });
  };

  const subtotal = items.reduce((acc, it) => acc + (it.quantity * it.unit_price), 0);
  const taxTotal = items.reduce((acc, it) => acc + (it.tax_amount || 0), 0);
  const grandTotal = Math.max(0, subtotal + taxTotal - (Number(discount) || 0));

  const handleCreateQuotation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomer) {
      alert('Please select a customer');
      return;
    }

    try {
      await api.createQuotation({
        customer_id: Number(selectedCustomer),
        date,
        discount: Number(discount),
        terms,
        notes,
        items,
      });
      setCreateModalOpen(false);
      fetchQuotations();
    } catch (err: any) {
      alert(err.message || 'Failed to create quotation');
    }
  };

  const handleConvertToInvoice = async (qId: number) => {
    if (confirm('Convert this Quotation into a formal GST Tax Invoice?')) {
      try {
        const res = await api.convertQuotationToInvoice(qId);
        alert(res.message);
        fetchQuotations();
      } catch (err: any) {
        alert(err.message || 'Conversion failed');
      }
    }
  };

  const handleShareWhatsApp = (q: Quotation) => {
    const msg = [
      `*COMMERCIAL QUOTATION - ${activeBusiness?.name || 'BizRadar'}*`,
      `---------------------------------`,
      `*Quote No:* ${q.quotation_number}`,
      `*Customer:* ${q.customer_name || 'Valued Client'}`,
      `*Date:* ${q.date}`,
      `*Subtotal:* Rs. ${q.subtotal.toLocaleString('en-IN')}`,
      `*GST Total:* Rs. ${q.tax_total.toLocaleString('en-IN')}`,
      `*Grand Total:* Rs. ${q.grand_total.toLocaleString('en-IN')}`,
      `*Status:* ${q.status.toUpperCase()}`,
      `---------------------------------`,
      q.terms ? `*Terms:* ${q.terms}\n---------------------------------` : '',
      `GSTIN: ${activeBusiness?.gstin || 'Not Provided'}`,
      `We look forward to working with you!`
    ].filter(Boolean).join('\n');

    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank');
  };

  const handleExportCSV = () => {
    if (quotations.length === 0) {
      alert('No quotations to export.');
      return;
    }
    const headers = ['Quote Number', 'Customer', 'Date', 'Subtotal', 'GST Total', 'Grand Total', 'Status'];
    const rows = quotations.map(q => [
      `"${q.quotation_number}"`,
      `"${q.customer_name || ''}"`,
      `"${q.date}"`,
      q.subtotal,
      q.tax_total,
      q.grand_total,
      `"${q.status}"`
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `BizRadar_Quotations_${new Date().toISOString().split('T')[0]}.csv`);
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
                Quotations & Estimates
              </h1>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400">
                {quotations.length} Estimates
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Issue itemized commercial estimates and convert them into live invoices with 1-click.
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
              <span>Create Quotation</span>
            </button>
          </div>
        </div>

        {/* Quotations List */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 font-bold uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-4">Quote Number</th>
                  <th className="px-6 py-4">Customer Name</th>
                  <th className="px-6 py-4">Issue Date</th>
                  <th className="px-6 py-4">Tax & Subtotal</th>
                  <th className="px-6 py-4">Grand Total (₹)</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
                {quotations.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-slate-400">
                      No quotations issued yet. Create your first quote above.
                    </td>
                  </tr>
                ) : (
                  quotations.map((q) => (
                    <tr key={q.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="px-6 py-4">
                        <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">
                          {q.quotation_number}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <p className="font-bold text-slate-900 dark:text-white">{q.customer_name || 'Direct Customer'}</p>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-slate-600 dark:text-slate-400">{q.date}</span>
                      </td>
                      <td className="px-6 py-4 text-slate-500">
                        <span>₹{q.subtotal.toLocaleString('en-IN')} + ₹{q.tax_total.toLocaleString('en-IN')} GST</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-black text-slate-900 dark:text-white text-sm">
                          ₹{q.grand_total.toLocaleString('en-IN')}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          q.status === 'converted'
                            ? 'bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300'
                            : q.status === 'sent'
                            ? 'bg-blue-100 dark:bg-blue-950 text-blue-700'
                            : 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700'
                        }`}>
                          {q.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleShareWhatsApp(q)}
                            title="Share Quotation on WhatsApp"
                            className="p-1.5 rounded-xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100 transition-colors"
                          >
                            <Share2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setViewQuotationModal(q)}
                            className="px-2.5 py-1 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-[11px] font-semibold hover:bg-slate-100 flex items-center gap-1"
                          >
                            <Printer className="w-3.5 h-3.5 text-slate-400" />
                            <span>View</span>
                          </button>
                          {q.status !== 'converted' ? (
                            <button
                              onClick={() => handleConvertToInvoice(q.id)}
                              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 font-bold text-[11px] transition-colors"
                            >
                              <Receipt className="w-3.5 h-3.5" />
                              <span>To Invoice</span>
                            </button>
                          ) : (
                            <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Invoiced
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Create Quotation Modal */}
        {createModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
            <div className="bg-white dark:bg-slate-900 w-full max-w-3xl rounded-3xl p-6 shadow-2xl border border-slate-200 dark:border-slate-800 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Create Quotation Estimate
                </h3>
                <button onClick={() => setCreateModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateQuotation} className="mt-4 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Customer / Client *</label>
                    <select
                      required
                      value={selectedCustomer}
                      onChange={(e) => setSelectedCustomer(e.target.value ? Number(e.target.value) : '')}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                    >
                      <option value="">Select Customer Account</option>
                      {customers.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Quotation Date</label>
                    <input
                      required
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                    />
                  </div>
                </div>

                {/* Line items table */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                      Itemized Scope & GST Breakdown
                    </label>
                    <button
                      type="button"
                      onClick={handleAddItem}
                      className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Row
                    </button>
                  </div>

                  <div className="space-y-2">
                    {items.map((item, idx) => (
                      <div key={idx} className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row gap-2 items-center text-xs">
                        {/* Quick pick product */}
                        <select
                          onChange={(e) => e.target.value && handleSelectProduct(idx, Number(e.target.value))}
                          className="w-full sm:w-32 px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                        >
                          <option value="">From Catalog</option>
                          {products.map((p) => (
                            <option key={p.id} value={p.id}>{p.name}</option>
                          ))}
                        </select>

                        <input
                          required
                          type="text"
                          placeholder="Item Description / Work Scope"
                          value={item.description}
                          onChange={(e) => handleItemChange(idx, 'description', e.target.value)}
                          className="flex-1 w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                        />

                        <div className="flex items-center gap-2 w-full sm:w-auto">
                          <input
                            type="number"
                            min="0.1"
                            step="any"
                            placeholder="Qty"
                            value={item.quantity}
                            onChange={(e) => handleItemChange(idx, 'quantity', e.target.value)}
                            className="w-16 px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-center"
                          />
                          <input
                            type="number"
                            min="0"
                            step="any"
                            placeholder="Rate (₹)"
                            value={item.unit_price}
                            onChange={(e) => handleItemChange(idx, 'unit_price', e.target.value)}
                            className="w-24 px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold"
                          />
                          <select
                            value={item.tax_rate}
                            onChange={(e) => handleItemChange(idx, 'tax_rate', e.target.value)}
                            className="w-20 px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold"
                          >
                            <option value={0}>0%</option>
                            <option value={5}>5%</option>
                            <option value={12}>12%</option>
                            <option value={18}>18%</option>
                            <option value={28}>28%</option>
                          </select>
                          <span className="font-bold text-slate-800 dark:text-slate-200 w-24 text-right">
                            ₹{(item.total_amount || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRemoveItem(idx)}
                            className="p-1 text-slate-400 hover:text-rose-500"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Summary calculation */}
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs space-y-1.5 max-w-xs ml-auto">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Taxable Subtotal:</span>
                    <span className="font-semibold">₹{subtotal.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">GST Total:</span>
                    <span className="font-semibold text-indigo-600">₹{taxTotal.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between items-center py-1">
                    <span className="text-slate-500">Discount (₹):</span>
                    <input
                      type="number"
                      value={discount}
                      onChange={(e) => setDiscount(Number(e.target.value))}
                      className="w-24 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-right font-bold text-xs"
                    />
                  </div>
                  <div className="flex justify-between pt-2 border-t border-slate-200 dark:border-slate-700 text-sm font-black text-slate-900 dark:text-white">
                    <span>Grand Total:</span>
                    <span>₹{grandTotal.toLocaleString('en-IN')}</span>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setCreateModalOpen(false)}
                    className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md shadow-indigo-600/30"
                  >
                    Generate Quotation
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* View / Print Quotation Modal */}
        {viewQuotationModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
            <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-3xl p-8 shadow-2xl border border-slate-200 dark:border-slate-800 max-h-[90vh] overflow-y-auto">
              <div className="flex items-start justify-between pb-6 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-2xl font-black text-slate-900 dark:text-white">COMMERCIAL QUOTATION</h2>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-50 dark:bg-purple-950 text-purple-600 uppercase">
                      OFFICIAL ESTIMATE
                    </span>
                  </div>
                  <p className="text-xs font-mono text-slate-500 mt-1">Quote Ref: {viewQuotationModal.quotation_number}</p>
                </div>
                <button onClick={() => setViewQuotationModal(null)} className="text-slate-400 hover:text-slate-600">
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
                  <p className="font-bold text-slate-400 uppercase text-[10px]">Estimate For:</p>
                  <p className="font-black text-sm text-slate-900 dark:text-white mt-1">{viewQuotationModal.customer_name || 'Direct Customer'}</p>
                  <p className="text-slate-500">Date: {viewQuotationModal.date}</p>
                  <p className="text-slate-500">Valid Until: 30 Days from Issue</p>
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
                    {viewQuotationModal.items?.map((it: any, i: number) => (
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
                <div className="max-w-xs space-y-1">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase inline-block ${
                    viewQuotationModal.status === 'converted'
                      ? 'bg-purple-100 text-purple-800'
                      : 'bg-emerald-100 text-emerald-800'
                  }`}>
                    Status: {viewQuotationModal.status}
                  </span>
                  {viewQuotationModal.terms && (
                    <p className="text-[11px] text-slate-500 pt-2">
                      <strong className="text-slate-700 dark:text-slate-300">Terms:</strong> {viewQuotationModal.terms}
                    </p>
                  )}
                </div>
                <div className="w-64 space-y-1.5">
                  <div className="flex justify-between text-slate-500">
                    <span>Taxable Value:</span>
                    <span>₹{viewQuotationModal.subtotal?.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>GST (CGST+SGST / IGST):</span>
                    <span>₹{viewQuotationModal.tax_total?.toLocaleString('en-IN')}</span>
                  </div>
                  {viewQuotationModal.discount > 0 && (
                    <div className="flex justify-between text-rose-500">
                      <span>Discount:</span>
                      <span>-₹{viewQuotationModal.discount?.toLocaleString('en-IN')}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm font-black text-slate-900 dark:text-white pt-2 border-t border-slate-200 dark:border-slate-800">
                    <span>Grand Total:</span>
                    <span>₹{viewQuotationModal.grand_total?.toLocaleString('en-IN')}</span>
                  </div>
                </div>
              </div>

              {/* Actions Footer */}
              <div className="flex items-center justify-between pt-6 border-t border-slate-200 dark:border-slate-800 mt-6">
                <button
                  type="button"
                  onClick={() => setViewQuotationModal(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  Close
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleShareWhatsApp(viewQuotationModal)}
                    className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm"
                  >
                    <Share2 className="w-4 h-4" />
                    <span>WhatsApp Quote</span>
                  </button>
                  <button
                    type="button"
                    onClick={handlePrint}
                    className="px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold text-xs flex items-center gap-1.5 shadow-sm"
                  >
                    <Printer className="w-4 h-4" />
                    <span>Print / PDF</span>
                  </button>
                  {viewQuotationModal.status !== 'converted' && (
                    <button
                      type="button"
                      onClick={() => {
                        const id = viewQuotationModal.id;
                        setViewQuotationModal(null);
                        handleConvertToInvoice(id);
                      }}
                      className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm"
                    >
                      <Receipt className="w-4 h-4" />
                      <span>Convert to Invoice</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
