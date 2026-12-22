'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/AuthContext';
import { api } from '@/lib/api';
import {
  Radar,
  Building,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Briefcase,
  Users,
  Package,
  FileSpreadsheet,
  Receipt,
  CreditCard,
  Warehouse,
  Truck,
  TrendingUp,
  Sliders,
  Sparkles,
  Layers,
  Zap,
  Globe,
  ShieldCheck,
} from 'lucide-react';

export default function OnboardingPage() {
  const router = useRouter();
  const { user, refreshBusinesses } = useAuth();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form states
  const [bizName, setBizName] = useState('');
  const [category, setCategory] = useState('construction');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('Delhi');
  const [country, setCountry] = useState('India');
  const [pincode, setPincode] = useState('');
  const [gstin, setGstin] = useState('');
  const [plan, setPlan] = useState('growth');

  const [selectedModules, setSelectedModules] = useState<string[]>([
    'crm', 'projects', 'quotations', 'invoices', 'expenses',
    'inventory', 'suppliers', 'bi_analytics', 'market_intel', 'opportunity_radar'
  ]);

  const [inviteEmails, setInviteEmails] = useState<string>('');

  const categories = [
    { id: 'construction', name: 'Construction Contractor', desc: 'Civil engineering, subcontracts, materials, CPWD/PWD tenders', icon: Building },
    { id: 'interior_design', name: 'Interior Designer', desc: 'Custom residential & commercial fitouts, finishes, client quotes', icon: Layers },
    { id: 'electrical_shop', name: 'Electrical Shop', desc: 'Retail & wholesale wire, cables, switchgear, price tracking', icon: Zap },
    { id: 'retail_shop', name: 'Retail Shop', desc: 'Point-of-sale inventory, barcode products, fast retail invoicing', icon: Package },
    { id: 'wholesale', name: 'Wholesaler / Distributor', desc: 'Bulk volume sales, supplier credit ledgers, transport logs', icon: Globe },
    { id: 'services', name: 'Service Business', desc: 'Professional consulting, milestone billing, client retainers', icon: Briefcase },
    { id: 'manufacturing', name: 'Small Manufacturer', desc: 'Raw material batch processing, BOM costing, dispatch invoices', icon: Warehouse },
    { id: 'other', name: 'Other Business Enterprise', desc: 'Custom operations with configurable module selection', icon: ShieldCheck },
  ];

  const availableModules = [
    { key: 'crm', name: 'Customer Management (CRM)', icon: Users, desc: 'Lead tracking, client directories, customer 360 views' },
    { key: 'products', name: 'Products & Services Catalog', icon: Package, desc: 'SKUs, HSN codes, custom units, selling/purchase prices' },
    { key: 'projects', name: 'Projects & Tasks', icon: Briefcase, desc: 'Milestones, team assignments, progress bars, budget tracking' },
    { key: 'quotations', name: 'Quotations & Estimates', icon: FileSpreadsheet, desc: 'Itemized client estimates with 1-click invoice conversion' },
    { key: 'invoices', name: 'GST Invoicing & Payments', icon: Receipt, desc: 'Full CGST, SGST, IGST tax breakdown and payment ledger' },
    { key: 'expenses', name: 'Expense Tracking', icon: CreditCard, desc: 'Direct cost tracking with supplier and project linkage' },
    { key: 'inventory', name: 'Inventory & Stock Alerts', icon: Warehouse, desc: 'Current stock counts, reorder warnings, threshold alerts' },
    { key: 'suppliers', name: 'Supplier Management', icon: Truck, desc: 'Vendor directory, performance ratings, purchase records' },
    { key: 'bi_analytics', name: 'Business Intelligence (Pillar B)', icon: TrendingUp, desc: 'Net profit results, margins, monthly revenue charts' },
    { key: 'market_intel', name: 'Market Intelligence (Pillar C)', icon: TrendingUp, desc: 'Competitor pricing tiers and regional commodity trends' },
    { key: 'opportunity_radar', name: 'Opportunity Radar (Pillar D)', icon: Radar, desc: 'CPWD & State PWD government tender matching' },
  ];

  const handleToggleModule = (key: string) => {
    setSelectedModules((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const handleComplete = async () => {
    setLoading(true);
    setError(null);

    const emailList = inviteEmails
      .split(',')
      .map((e) => e.trim())
      .filter((e) => e.length > 0);

    try {
      const payload = {
        business: {
          name: bizName,
          category,
          phone,
          email: email || user?.email,
          address,
          city,
          state,
          country,
          pincode,
          gstin,
          plan,
        },
        modules: selectedModules,
        invited_emails: emailList,
      };

      const newBiz = await api.completeOnboarding(payload);
      localStorage.setItem('bizradar_active_business_id', newBiz.id.toString());
      await refreshBusinesses();
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Failed to complete workspace initialization');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-12 px-4 sm:px-6 lg:px-8 flex flex-col justify-center">
      <div className="max-w-3xl mx-auto w-full">
        {/* Wizard Header */}
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 to-cyan-400 flex items-center justify-center text-white mx-auto shadow-md shadow-indigo-600/30 mb-3">
            <Radar className="w-6 h-6 animate-pulse" />
          </div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">
            Business Workspace Setup Wizard
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Step {step} of 6 &mdash; Configure BizRadar for your trade
          </p>

          {/* Stepper Progress Indicator */}
          <div className="flex items-center justify-center gap-2 mt-6">
            {[1, 2, 3, 4, 5, 6].map((s) => (
              <div
                key={s}
                className={`h-2 rounded-full transition-all ${
                  s === step
                    ? 'w-10 bg-indigo-600'
                    : s < step
                    ? 'w-6 bg-emerald-500'
                    : 'w-6 bg-slate-200 dark:bg-slate-800'
                }`}
              />
            ))}
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-400 text-xs font-medium">
            {error}
          </div>
        )}

        <div className="bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl">
          {/* STEP 1: Basic Information */}
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Step 1: Business Information
                </h3>
                <p className="text-xs text-slate-500">Enter your official registered trade credentials.</p>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Business / Company Name *</label>
                <input
                  required
                  type="text"
                  value={bizName}
                  onChange={(e) => setBizName(e.target.value)}
                  placeholder="e.g. Skyline Infrastructure & Projects Ltd"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">Business Phone</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Official Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="contact@company.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Registered Address</label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Office 402, Signature Plaza, Sector 18"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">City</label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="New Delhi"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">State</label>
                  <input
                    type="text"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    placeholder="Delhi"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Pincode</label>
                  <input
                    type="text"
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder="110001"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">GSTIN (Optional, 15 Characters)</label>
                <input
                  type="text"
                  maxLength={15}
                  value={gstin}
                  onChange={(e) => setGstin(e.target.value.toUpperCase())}
                  placeholder="07AAAAA0000A1Z5"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono uppercase"
                />
              </div>
            </div>
          )}

          {/* STEP 2: Select Business Category */}
          {step === 2 && (
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Step 2: Select Business Category
              </h3>
              <p className="text-xs text-slate-500 mb-5">
                BizRadar customizes your default templates and tender match criteria based on this choice.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {categories.map((c) => {
                  const Icon = c.icon;
                  const isSelected = category === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setCategory(c.id)}
                      className={`p-4 rounded-2xl border text-left transition-all ${
                        isSelected
                          ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/40 ring-2 ring-indigo-500/20'
                          : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center gap-3 mb-2">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                          isSelected ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                        }`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <span className="text-xs font-bold text-slate-900 dark:text-white">{c.name}</span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">{c.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 3: Select Required Modules */}
          {step === 3 && (
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Step 3: Choose Enabled Modules
              </h3>
              <p className="text-xs text-slate-500 mb-5">
                Enable only the functional pillars you require. You can toggle these anytime in workspace settings.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {availableModules.map((m) => {
                  const Icon = m.icon;
                  const isEnabled = selectedModules.includes(m.key);
                  return (
                    <div
                      key={m.key}
                      onClick={() => handleToggleModule(m.key)}
                      className={`p-3.5 rounded-2xl border cursor-pointer transition-all flex items-start gap-3 ${
                        isEnabled
                          ? 'border-indigo-600 bg-indigo-50/40 dark:bg-indigo-950/30'
                          : 'border-slate-200 dark:border-slate-800 opacity-60'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isEnabled}
                        onChange={() => {}}
                        className="mt-1 rounded text-indigo-600 focus:ring-indigo-500"
                      />
                      <div>
                        <p className="text-xs font-bold text-slate-900 dark:text-white">{m.name}</p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{m.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 4: Invite Team */}
          {step === 4 && (
            <div className="space-y-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Step 4: Invite Team Members (Optional)
                </h3>
                <p className="text-xs text-slate-500">
                  Add email addresses of colleagues you want to invite to this business workspace.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">
                  Team Member Emails (Comma separated)
                </label>
                <textarea
                  rows={4}
                  value={inviteEmails}
                  onChange={(e) => setInviteEmails(e.target.value)}
                  placeholder="manager@company.in, site_engineer@company.in, accountant@company.in"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  Invited members will receive workspace credentials with Employee / Manager roles.
                </p>
              </div>
            </div>
          )}

          {/* STEP 5: Preferences & Plan */}
          {step === 5 && (
            <div className="space-y-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Step 5: Workspace Preferences
                </h3>
                <p className="text-xs text-slate-500">Configure currency, subscription plan, and defaults.</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">Operating Currency</label>
                  <input
                    disabled
                    type="text"
                    value="INR (₹ - Indian Rupee)"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-xs text-slate-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Subscription Plan</label>
                  <select
                    value={plan}
                    onChange={(e) => setPlan(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  >
                    <option value="starter">Starter Plan (3 Users)</option>
                    <option value="growth">Growth Plan (15 Users, Market Intel)</option>
                    <option value="enterprise">Enterprise Plan (Unlimited, Full Pillars)</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* STEP 6: Review & Finalize */}
          {step === 6 && (
            <div className="space-y-5">
              <div className="text-center py-4">
                <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-2" />
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  Ready to Launch Workspace!
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Review your business summary before provisioning.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-500">Business Name:</span>
                  <span className="font-bold text-slate-900 dark:text-white">{bizName || 'My Business'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Category:</span>
                  <span className="font-bold capitalize">{category.replace('_', ' ')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Location:</span>
                  <span>{city || 'National'}, {state}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Plan:</span>
                  <span className="capitalize font-semibold text-indigo-600">{plan}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Active Modules:</span>
                  <span>{selectedModules.length} Modules Enabled</span>
                </div>
              </div>
            </div>
          )}

          {/* Wizard Controls */}
          <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep(step - 1)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-1.5"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
            ) : <div />}

            {step < 6 ? (
              <button
                type="button"
                onClick={() => {
                  if (step === 1 && !bizName.trim()) {
                    setError('Please provide a business name.');
                    return;
                  }
                  setError(null);
                  setStep(step + 1);
                }}
                className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md shadow-indigo-600/30 flex items-center gap-1.5"
              >
                <span>Continue</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                disabled={loading}
                onClick={handleComplete}
                className="px-8 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-lg shadow-emerald-600/30 flex items-center gap-2"
              >
                <span>{loading ? 'Provisioning Workspace...' : 'Create Business Workspace'}</span>
                <Sparkles className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
