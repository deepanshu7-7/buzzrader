'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import AppLayout from '@/components/AppLayout';
import { useAuth } from '@/lib/AuthContext';
import { api } from '@/lib/api';
import { DashboardSummary } from '@/lib/types';
import {
  TrendingUp,
  CreditCard,
  Briefcase,
  Users,
  AlertTriangle,
  FileText,
  Warehouse,
  Radar,
  ArrowUpRight,
  ArrowDownRight,
  Plus,
  RefreshCw,
  ExternalLink,
  ShieldCheck,
  Building,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
} from 'recharts';

export default function DashboardPage() {
  const { activeBusiness } = useAuth();
  const [data, setData] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const res = await api.getDashboardSummary();
      setData(res);
    } catch (err) {
      console.error('Failed to load dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeBusiness) {
      fetchDashboardData();
    }
  }, [activeBusiness]);

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Top Header / Greeting */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                Business & Intelligence Dashboard
              </h1>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800 capitalize">
                {activeBusiness?.category ? activeBusiness.category.replace('_', ' ') : 'Enterprise'}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Live operational metrics, profit analysis, and regional market intelligence for {activeBusiness?.name}.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={fetchDashboardData}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-white dark:hover:bg-slate-900 text-slate-600 dark:text-slate-300 text-xs font-semibold flex items-center gap-1.5 transition-colors"
              title="Refresh live metrics"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>

            <Link
              href="/invoices"
              className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md shadow-indigo-600/30 flex items-center gap-1.5 transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Invoice</span>
            </Link>
          </div>
        </div>

        {/* 1. FINANCIAL KPI CARDS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Revenue */}
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
              <span>Total Revenue (Collected)</span>
              <span className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600">
                <ArrowUpRight className="w-4 h-4" />
              </span>
            </div>
            <div className="mt-3">
              <span className="text-2xl font-black text-slate-900 dark:text-white">
                ₹{data?.financial.total_revenue.toLocaleString('en-IN', { maximumFractionDigits: 0 }) || '0'}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              Total Invoiced: ₹{data?.financial.total_invoiced.toLocaleString('en-IN', { maximumFractionDigits: 0 }) || '0'}
            </p>
          </div>

          {/* Expenses */}
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
              <span>Total Operating Expenses</span>
              <span className="p-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/60 text-rose-600">
                <ArrowDownRight className="w-4 h-4" />
              </span>
            </div>
            <div className="mt-3">
              <span className="text-2xl font-black text-slate-900 dark:text-white">
                ₹{data?.financial.total_expenses.toLocaleString('en-IN', { maximumFractionDigits: 0 }) || '0'}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              Materials, Subcontracts, Wages
            </p>
          </div>

          {/* Net Result & Margin */}
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
              <span>Net Operating Result</span>
              <span className="p-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600">
                <TrendingUp className="w-4 h-4" />
              </span>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className={`text-2xl font-black ${
                (data?.financial.net_operating_result || 0) >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600'
              }`}>
                ₹{data?.financial.net_operating_result.toLocaleString('en-IN', { maximumFractionDigits: 0 }) || '0'}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              Profit Margin: {data?.financial.profit_margin_pct || 0}%
            </p>
          </div>

          {/* Pending & Overdue */}
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
              <span>Pending Receivables</span>
              <span className="p-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/60 text-amber-600">
                <CreditCard className="w-4 h-4" />
              </span>
            </div>
            <div className="mt-3">
              <span className="text-2xl font-black text-slate-900 dark:text-white">
                ₹{data?.financial.pending_payments.toLocaleString('en-IN', { maximumFractionDigits: 0 }) || '0'}
              </span>
            </div>
            <p className="text-[11px] text-rose-500 font-medium mt-1">
              {data?.financial.overdue_invoices_count || 0} overdue invoices (₹{data?.financial.overdue_amount.toLocaleString('en-IN') || 0})
            </p>
          </div>
        </div>

        {/* 2. CHARTS SECTION (Recharts Revenue vs Expense) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Monthly Revenue vs Expenses Trajectory
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">Operating cashflow trajectory over past 6 months</p>
              </div>
              <div className="flex items-center gap-4 text-xs font-semibold">
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-indigo-600" />
                  <span>Revenue</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-rose-500" />
                  <span>Expenses</span>
                </div>
              </div>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data?.charts.monthly_performance || []}>
                  <defs>
                    <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#4f46e5" stopOpacity={0.0} />
                    </linearGradient>
                    <linearGradient id="colorExp" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#f43f5e" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.2} />
                  <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#94a3b8' }} />
                  <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#94a3b8' }} tickFormatter={(val) => `₹${(val / 100000).toFixed(0)}L`} />
                  <Tooltip
                    formatter={(val: any) => [`₹${Number(val).toLocaleString('en-IN')}`, '']}
                    contentStyle={{ borderRadius: '12px', fontSize: '12px', backgroundColor: '#0f172a', borderColor: '#334155', color: '#fff' }}
                  />
                  <Area type="monotone" dataKey="revenue" stroke="#4f46e5" strokeWidth={2.5} fillOpacity={1} fill="url(#colorRev)" />
                  <Area type="monotone" dataKey="expenses" stroke="#f43f5e" strokeWidth={2} fillOpacity={1} fill="url(#colorExp)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Expense Distribution */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Expense Allocation
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">Top expenditure categories</p>

              <div className="mt-4 space-y-3">
                {data?.charts.expense_distribution.slice(0, 5).map((cat, idx) => (
                  <div key={idx} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold text-slate-700 dark:text-slate-300">{cat.category}</span>
                      <span className="text-slate-500 font-mono">₹{cat.amount.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-indigo-500 to-cyan-400 rounded-full"
                        style={{
                          width: `${Math.min(100, (cat.amount / (data.financial.total_expenses || 1)) * 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <Link
              href="/expenses"
              className="mt-6 inline-flex items-center justify-between text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline pt-4 border-t border-slate-100 dark:border-slate-800"
            >
              <span>View full expense ledger</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* 3. INTELLIGENCE & OPERATIONS GRID (Pillars C & D + Operations) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Opportunity Intelligence Widget (Pillar D) */}
          <div className="p-6 rounded-3xl bg-gradient-to-br from-indigo-900/90 to-slate-900 text-white shadow-md relative overflow-hidden">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-amber-400/20 text-amber-300 flex items-center justify-center">
                  <Radar className="w-4 h-4 animate-pulse" />
                </div>
                <div>
                  <h4 className="font-bold text-sm">Opportunity Radar</h4>
                  <p className="text-[10px] text-indigo-200">Pillar D &bull; Government Tenders</p>
                </div>
              </div>
              <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30">
                {data?.intelligence.available_government_tenders || 0} Live Tenders
              </span>
            </div>

            <p className="text-xs text-indigo-100/80 leading-relaxed mb-6">
              CPWD, Maharashtra PWD, and Smart Cities missions have released new tenders matching your capability profile.
            </p>

            <Link
              href="/opportunities"
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl font-bold text-xs bg-amber-400 hover:bg-amber-300 text-slate-900 transition-all shadow-md"
            >
              <span>Explore Matching Tenders</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Market Intelligence Widget (Pillar C) */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 flex items-center justify-center">
                    <TrendingUp className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-slate-900 dark:text-white">Market Intelligence</h4>
                    <p className="text-[10px] text-slate-400">Pillar C &bull; Pricing & Competitors</p>
                  </div>
                </div>
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-400 border border-teal-200 dark:border-teal-800">
                  {data?.intelligence.competitors_monitored || 0} Competitors
                </span>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Tracking {data?.intelligence.market_commodities_tracked || 0} key material commodity prices (Steel Rebars, Cement Grade 53, RMC).
              </p>
            </div>

            <Link
              href="/market-intel"
              className="mt-6 inline-flex items-center justify-between text-xs font-semibold text-teal-600 dark:text-teal-400 hover:underline pt-4 border-t border-slate-100 dark:border-slate-800"
            >
              <span>View competitor price matrix</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Operations Overview Widget */}
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 flex items-center justify-center">
                    <Briefcase className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-slate-900 dark:text-white">Operations Active</h4>
                    <p className="text-[10px] text-slate-400">Pillar A &bull; CRM & Projects</p>
                  </div>
                </div>
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-slate-500">Active Projects</span>
                  <span className="font-bold text-slate-900 dark:text-white">{data?.business.active_projects || 0} ongoing</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-slate-500">Active Customers</span>
                  <span className="font-bold text-slate-900 dark:text-white">{data?.business.total_customers || 0} registered</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-500">Low Stock Warnings</span>
                  <span className="font-bold text-rose-500">{data?.inventory.low_stock_count || 0} items critical</span>
                </div>
              </div>
            </div>

            <Link
              href="/crm"
              className="mt-4 inline-flex items-center justify-between text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline pt-3 border-t border-slate-100 dark:border-slate-800"
            >
              <span>Manage customer accounts</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
