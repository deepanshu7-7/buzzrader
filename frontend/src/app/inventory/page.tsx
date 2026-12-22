'use client';

import React, { useState, useEffect } from 'react';
import AppLayout from '@/components/AppLayout';
import { useAuth } from '@/lib/AuthContext';
import { api } from '@/lib/api';
import { Product, Supplier } from '@/lib/types';
import {
  Warehouse,
  Truck,
  Plus,
  AlertTriangle,
  Star,
  CheckCircle2,
  Search,
  X,
  Phone,
  Mail,
  MapPin,
  Trash2,
} from 'lucide-react';

export default function InventoryPage() {
  const { activeBusiness } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'inventory' | 'suppliers'>('inventory');

  // Supplier modal
  const [addSupplierModal, setAddSupplierModal] = useState(false);
  const [supName, setSupName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('Delhi');
  const [gstin, setGstin] = useState('');
  const [category, setCategory] = useState('');
  const [rating, setRating] = useState<number>(4.8);
  const [notes, setNotes] = useState('');

  const fetchData = async () => {
    try {
      setLoading(true);
      const [pRes, sRes] = await Promise.all([
        api.listProducts(),
        api.listSuppliers(),
      ]);
      setProducts(pRes);
      setSuppliers(sRes);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeBusiness) {
      fetchData();
    }
  }, [activeBusiness]);

  const handleCreateSupplier = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createSupplier({
        name: supName,
        contact_person: contactPerson,
        phone,
        email,
        city,
        state,
        gstin,
        category,
        rating: Number(rating),
        notes,
      });
      setAddSupplierModal(false);
      resetSupplierForm();
      fetchData();
    } catch (err: any) {
      alert(err.message || 'Failed to add supplier');
    }
  };

  const handleDeleteSupplier = async (id: number) => {
    if (confirm('Delete this supplier record?')) {
      try {
        await api.deleteSupplier(id);
        fetchData();
      } catch (err: any) {
        alert(err.message || 'Failed to delete');
      }
    }
  };

  const resetSupplierForm = () => {
    setSupName('');
    setContactPerson('');
    setPhone('');
    setEmail('');
    setCity('');
    setGstin('');
    setCategory('');
    setNotes('');
  };

  const lowStockItems = products.filter((p) => p.type !== 'service' && p.current_stock <= p.min_stock_alert);

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                Inventory & Suppliers
              </h1>
              {lowStockItems.length > 0 && (
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-400 flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" />
                  <span>{lowStockItems.length} Low Stock</span>
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Real-time material stock counts, reorder warnings, and vendor procurement directories.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setAddSupplierModal(true)}
              className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md shadow-indigo-600/30 flex items-center gap-1.5 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Add Supplier</span>
            </button>
          </div>
        </div>

        {/* Tab switch */}
        <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800">
          <button
            onClick={() => setTab('inventory')}
            className={`pb-3 px-3 text-xs font-bold border-b-2 transition-colors flex items-center gap-2 ${
              tab === 'inventory'
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <Warehouse className="w-4 h-4" />
            <span>Stock Balances & Thresholds ({products.length})</span>
          </button>
          <button
            onClick={() => setTab('suppliers')}
            className={`pb-3 px-3 text-xs font-bold border-b-2 transition-colors flex items-center gap-2 ${
              tab === 'suppliers'
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <Truck className="w-4 h-4" />
            <span>Supplier Directory ({suppliers.length})</span>
          </button>
        </div>

        {tab === 'inventory' ? (
          <div className="space-y-6">
            {/* Low stock alert callout */}
            {lowStockItems.length > 0 && (
              <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-rose-800 dark:text-rose-300">
                    Reorder Required for {lowStockItems.length} Materials
                  </h4>
                  <p className="text-xs text-rose-700 dark:text-rose-400 mt-0.5">
                    The following items have dropped below your configured safety buffer:
                  </p>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {lowStockItems.map((item) => (
                      <span key={item.id} className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-rose-200 text-rose-700 dark:text-rose-400 text-[11px] font-bold">
                        {item.name}: {item.current_stock} {item.unit} (Min: {item.min_stock_alert})
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Inventory table */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 font-bold uppercase tracking-wider">
                  <tr>
                    <th className="px-6 py-4">Item & SKU</th>
                    <th className="px-6 py-4">Category</th>
                    <th className="px-6 py-4">Current Stock</th>
                    <th className="px-6 py-4">Reorder Minimum</th>
                    <th className="px-6 py-4">Unit Purchase Cost</th>
                    <th className="px-6 py-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
                  {products.filter((p) => p.type !== 'service').map((p) => {
                    const isLow = p.current_stock <= p.min_stock_alert;
                    return (
                      <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                        <td className="px-6 py-4">
                          <p className="font-bold text-slate-900 dark:text-white">{p.name}</p>
                          <p className="text-[11px] font-mono text-slate-400">{p.sku}</p>
                        </td>
                        <td className="px-6 py-4 text-slate-600 dark:text-slate-300">{p.category}</td>
                        <td className="px-6 py-4">
                          <span className={`font-bold text-sm ${isLow ? 'text-rose-600 font-black' : 'text-slate-900 dark:text-white'}`}>
                            {p.current_stock.toLocaleString('en-IN')} {p.unit}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-slate-500">{p.min_stock_alert} {p.unit}</td>
                        <td className="px-6 py-4 font-mono font-semibold">₹{p.purchase_price.toLocaleString('en-IN')}</td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            isLow
                              ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-400'
                              : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400'
                          }`}>
                            {isLow ? 'LOW STOCK' : 'ADEQUATE'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          /* Suppliers tab */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {suppliers.length === 0 ? (
              <div className="col-span-3 p-12 text-center text-slate-400 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800">
                No registered suppliers yet. Add your first supplier above.
              </div>
            ) : (
              suppliers.map((s) => (
                <div
                  key={s.id}
                  className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400">
                        {s.category || 'Vendor'}
                      </span>
                      <div className="flex items-center gap-1 text-amber-500 font-bold text-xs">
                        <Star className="w-3.5 h-3.5 fill-amber-500" />
                        <span>{s.rating}</span>
                      </div>
                    </div>

                    <h3 className="font-bold text-base text-slate-900 dark:text-white">{s.name}</h3>
                    {s.contact_person && (
                      <p className="text-xs text-slate-500 mt-0.5">Contact: {s.contact_person}</p>
                    )}

                    <div className="mt-4 space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                      {s.phone && (
                        <div className="flex items-center gap-2">
                          <Phone className="w-3.5 h-3.5 text-slate-400" />
                          <span>{s.phone}</span>
                        </div>
                      )}
                      {s.email && (
                        <div className="flex items-center gap-2">
                          <Mail className="w-3.5 h-3.5 text-slate-400" />
                          <span>{s.email}</span>
                        </div>
                      )}
                      {s.city && (
                        <div className="flex items-center gap-2">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" />
                          <span>{s.city}, {s.state || ''}</span>
                        </div>
                      )}
                      {s.gstin && (
                        <p className="text-[11px] font-mono text-slate-400 pt-1">
                          GSTIN: {s.gstin}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="mt-6 pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                    <button
                      onClick={() => handleDeleteSupplier(s.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 text-xs font-semibold flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Add Supplier Modal */}
        {addSupplierModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
            <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-3xl p-6 shadow-2xl border border-slate-200 dark:border-slate-800 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Add New Supplier
                </h3>
                <button onClick={() => setAddSupplierModal(false)} className="text-slate-400 hover:text-slate-600">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateSupplier} className="mt-4 space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold mb-1">Company / Supplier Name *</label>
                  <input
                    required
                    type="text"
                    value={supName}
                    onChange={(e) => setSupName(e.target.value)}
                    placeholder="e.g. Jindal Steel Direct Regional Depot"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Contact Person</label>
                    <input
                      type="text"
                      value={contactPerson}
                      onChange={(e) => setContactPerson(e.target.value)}
                      placeholder="e.g. Ramesh Iyer"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Category</label>
                    <input
                      type="text"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      placeholder="Steel, Cement, Wiring, Plywood"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Phone</label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 00000"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Email</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="orders@supplier.in"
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
                      placeholder="Ghaziabad"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">GSTIN (15 Chars)</label>
                    <input
                      type="text"
                      maxLength={15}
                      value={gstin}
                      onChange={(e) => setGstin(e.target.value.toUpperCase())}
                      placeholder="09AAAAA0000A1Z5"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs uppercase font-mono"
                    />
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setAddSupplierModal(false)}
                    className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md shadow-indigo-600/30"
                  >
                    Save Supplier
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
