'use client';

import React, { useState, useEffect } from 'react';
import AppLayout from '@/components/AppLayout';
import { useAuth } from '@/lib/AuthContext';
import { api } from '@/lib/api';
import {
  Settings,
  Building,
  Save,
  CheckCircle2,
  Sliders,
  ShieldCheck,
  CreditCard,
  Layers,
  Cloud,
  Upload,
  Flame,
  Sparkles,
} from 'lucide-react';
import { uploadToFirebaseStorage, isFirebaseConfigured } from '@/lib/firebase';

export default function SettingsPage() {
  const { activeBusiness, refreshBusinesses } = useAuth();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [pincode, setPincode] = useState('');
  const [gstin, setGstin] = useState('');
  const [currency, setCurrency] = useState('INR');
  const [logoUrl, setLogoUrl] = useState('');
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [logoMsg, setLogoMsg] = useState<string | null>(null);

  const [enabledModules, setEnabledModules] = useState<string[]>([]);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingModules, setSavingModules] = useState(false);
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [moduleMsg, setModuleMsg] = useState<string | null>(null);

  const allModules = [
    { key: 'crm', name: 'Customer Management (CRM)', desc: 'Client contacts, 360 views, payment histories' },
    { key: 'products', name: 'Products & Services Catalog', desc: 'Item SKUs, HSN codes, and custom sales pricing' },
    { key: 'projects', name: 'Projects & Work Orders', desc: 'Site milestones, task checklists, and budget allocation' },
    { key: 'quotations', name: 'Quotations & Estimates', desc: 'Detailed commercial estimates convertible to invoices' },
    { key: 'invoices', name: 'GST Invoicing & Payments', desc: 'Intra/Inter-state tax breakdowns and receivables' },
    { key: 'expenses', name: 'Expense Tracking', desc: 'Operating costs categorized and linked to projects' },
    { key: 'inventory', name: 'Inventory & Stock Alerts', desc: 'Warehouse quantities and low stock thresholds' },
    { key: 'suppliers', name: 'Supplier Management', desc: 'Vendor directory and supplier performance ratings' },
    { key: 'bi_analytics', name: 'Business Intelligence (Pillar B)', desc: 'Executive dashboard, profit margins, cashflow charts' },
    { key: 'market_intel', name: 'Market Intelligence (Pillar C)', desc: 'Regional commodity prices and competitor monitoring' },
    { key: 'opportunity_radar', name: 'Opportunity Radar (Pillar D)', desc: 'Live CPWD and government tender compatibility scanner' },
  ];

  useEffect(() => {
    if (activeBusiness) {
      setName(activeBusiness.name || '');
      setPhone(activeBusiness.phone || '');
      setEmail(activeBusiness.email || '');
      setAddress(activeBusiness.address || '');
      setCity(activeBusiness.city || '');
      setState(activeBusiness.state || '');
      setPincode(activeBusiness.pincode || '');
      setGstin(activeBusiness.gstin || '');
      setCurrency(activeBusiness.currency || 'INR');
      setLogoUrl(activeBusiness.logo_url || '');
      setEnabledModules(activeBusiness.enabled_modules || []);
    }
  }, [activeBusiness]);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingLogo(true);
    setLogoMsg(null);
    try {
      const downloadUrl = await uploadToFirebaseStorage(file, `logos/${activeBusiness?.id || 'biz'}`);
      setLogoUrl(downloadUrl);
      await api.updateCurrentBusiness({ logo_url: downloadUrl });
      await refreshBusinesses();
      setLogoMsg('Logo uploaded to Firebase Cloud Storage and saved.');
    } catch (err: any) {
      console.warn('Firebase storage fallback notice:', err);
      // If Firebase bucket is not configured, preview local object URL and notify user
      const localPreviewUrl = URL.createObjectURL(file);
      setLogoUrl(localPreviewUrl);
      await api.updateCurrentBusiness({ logo_url: localPreviewUrl });
      setLogoMsg('Logo updated (Local preview; configure Firebase Storage for production cloud hosting).');
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg(null);
    try {
      await api.updateCurrentBusiness({
        name,
        phone,
        email,
        address,
        city,
        state,
        pincode,
        gstin,
        currency,
        logo_url: logoUrl,
      });
      setProfileMsg('Business profile saved successfully.');
      await refreshBusinesses();
    } catch (err: any) {
      alert(err.message || 'Failed to update profile');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleToggleModule = (key: string) => {
    setEnabledModules((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const handleSaveModules = async () => {
    setSavingModules(true);
    setModuleMsg(null);
    try {
      await api.updateBusinessModules(enabledModules);
      setModuleMsg('Active modules updated successfully.');
      await refreshBusinesses();
    } catch (err: any) {
      alert(err.message || 'Failed to update modules');
    } finally {
      setSavingModules(false);
    }
  };

  return (
    <AppLayout>
      <div className="space-y-8 max-w-4xl">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Workspace Settings
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Configure legal business information, GSTIN, operating currency, and modular functional pillars.
          </p>
        </div>

        {/* 1. Profile form */}
        <div className="p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between pb-6 border-b border-slate-100 dark:border-slate-800 mb-6">
            <div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white">Business Information</h3>
              <p className="text-xs text-slate-500 mt-0.5">Details displayed on customer quotations and GST tax invoices.</p>
            </div>
            {profileMsg && (
              <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" /> {profileMsg}
              </span>
            )}
          </div>

          <form onSubmit={handleUpdateProfile} className="space-y-4 text-xs">
            {/* Logo Upload & Preview */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/60 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-indigo-100 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 flex items-center justify-center font-bold text-lg overflow-hidden border border-indigo-200 dark:border-indigo-800 shadow-2xs flex-shrink-0">
                  {logoUrl ? (
                    <img src={logoUrl} alt="Business Logo" className="w-full h-full object-cover" />
                  ) : (
                    <span>{name?.charAt(0) || 'B'}</span>
                  )}
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white">Business Logo (Cloud Storage)</h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Uploaded directly to Firebase Storage for quotation and tax invoice branding.
                  </p>
                  {logoMsg && (
                    <p className="text-[11px] font-bold text-emerald-600 mt-1 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> {logoMsg}
                    </p>
                  )}
                </div>
              </div>

              <label className="cursor-pointer px-4 py-2 rounded-xl bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200 font-semibold text-xs flex items-center gap-2 hover:bg-slate-100 dark:hover:bg-slate-650 transition-all flex-shrink-0">
                <Upload className="w-3.5 h-3.5 text-indigo-600" />
                <span>{uploadingLogo ? 'Uploading to Firebase...' : 'Upload Logo'}</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml"
                  onChange={handleLogoUpload}
                  className="hidden"
                  disabled={uploadingLogo}
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold mb-1">Company / Entity Name</label>
                <input
                  required
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">GSTIN (15 Digits)</label>
                <input
                  type="text"
                  maxLength={15}
                  value={gstin}
                  onChange={(e) => setGstin(e.target.value.toUpperCase())}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 uppercase font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold mb-1">Official Phone</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Billing Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold mb-1">Registered Address</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block font-semibold mb-1">City</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">State</label>
                <input
                  type="text"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Pincode</label>
                <input
                  type="text"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                />
              </div>
            </div>

            <div className="pt-4 flex justify-end">
              <button
                type="submit"
                disabled={savingProfile}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-indigo-600/30"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{savingProfile ? 'Saving...' : 'Save Profile Changes'}</span>
              </button>
            </div>
          </form>
        </div>

        {/* 2. Modular Architecture Configuration */}
        <div className="p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between pb-6 border-b border-slate-100 dark:border-slate-800 mb-6">
            <div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white">Active Modules Configuration</h3>
              <p className="text-xs text-slate-500 mt-0.5">Toggle operational modules according to your business category.</p>
            </div>
            {moduleMsg && (
              <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" /> {moduleMsg}
              </span>
            )}
          </div>

          <div className="space-y-3">
            {allModules.map((m) => {
              const isEnabled = enabledModules.includes(m.key);
              return (
                <div
                  key={m.key}
                  onClick={() => handleToggleModule(m.key)}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all flex items-center justify-between ${
                    isEnabled
                      ? 'border-indigo-600/80 bg-indigo-50/40 dark:bg-indigo-950/30'
                      : 'border-slate-200 dark:border-slate-800 opacity-60'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={isEnabled}
                      onChange={() => {}}
                      className="rounded text-indigo-600 focus:ring-indigo-500"
                    />
                    <div>
                      <p className="text-xs font-bold text-slate-900 dark:text-white">{m.name}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">{m.desc}</p>
                    </div>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    isEnabled ? 'bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300' : 'bg-slate-200 text-slate-600'
                  }`}>
                    {isEnabled ? 'ENABLED' : 'DISABLED'}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="pt-6 mt-6 border-t border-slate-100 dark:border-slate-800 flex justify-end">
            <button
              onClick={handleSaveModules}
              disabled={savingModules}
              className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-indigo-600/30"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{savingModules ? 'Updating...' : 'Save Module Preferences'}</span>
            </button>
          </div>
        </div>

        {/* 3. Firebase Cloud Integrations & Status */}
        <div className="p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between pb-6 border-b border-slate-100 dark:border-slate-800 mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 flex items-center justify-center font-bold">
                <Flame className="w-5 h-5 fill-amber-500 text-amber-500" />
              </div>
              <div>
                <h3 className="font-bold text-base text-slate-900 dark:text-white">Firebase Cloud Integration</h3>
                <p className="text-xs text-slate-500 mt-0.5">Connected Firebase Authentication, Cloud Storage, and environment configuration.</p>
              </div>
            </div>
            <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase flex items-center gap-1 ${
              isFirebaseConfigured
                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
            }`}>
              <Sparkles className="w-3 h-3" />
              <span>{isFirebaseConfigured ? 'Connected' : 'Dev / Demo Mode'}</span>
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-2xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-850">
              <p className="font-bold text-slate-700 dark:text-slate-300">Firebase Authentication</p>
              <p className="text-slate-500 mt-1 text-[11px]">
                Active Providers: <strong>Google Sign-In</strong> & <strong>Email/Password</strong>. Tokens verified by FastAPI backend.
              </p>
              <div className="mt-3 flex items-center gap-1.5 text-emerald-600 font-semibold text-[11px]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Ready for single sign-on</span>
              </div>
            </div>

            <div className="p-4 rounded-2xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-850">
              <p className="font-bold text-slate-700 dark:text-slate-300">Firebase Cloud Storage</p>
              <p className="text-slate-500 mt-1 text-[11px]">
                Configured Bucket: <code className="font-mono text-indigo-600">{process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || 'Not configured'}</code>
              </p>
              <div className="mt-3 flex items-center gap-1.5 text-indigo-600 font-semibold text-[11px]">
                <Cloud className="w-3.5 h-3.5" />
                <span>Media & Receipt attachments</span>
              </div>
            </div>
          </div>

          <div className="mt-4 p-4 rounded-2xl bg-slate-100 dark:bg-slate-800/60 text-slate-500 text-[11px] font-mono leading-relaxed">
            Project ID: {process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'Not configured'} &bull; Auth Domain: {process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || 'Not configured'}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
