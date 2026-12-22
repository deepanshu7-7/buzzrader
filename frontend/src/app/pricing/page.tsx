import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo';
import { ArrowLeft, Check, Sparkles } from 'lucide-react';

export const metadata: Metadata = buildPageMetadata({
  title: 'Pricing',
  description:
    'Simple INR pricing plans for bizradar Starter, Growth, and Enterprise workspaces tailored for Indian SMEs, contractors, wholesalers, and manufacturers.',
  path: '/pricing',
});

export default function PricingPage() {
  const plans = [
    {
      name: 'Starter',
      price: '₹2,499',
      period: '/month',
      desc: 'Ideal for independent retail shops, small electrical dealers, and freelancers.',
      popular: false,
      features: [
        'Up to 3 Team Members',
        'Customer Management (CRM)',
        'Product & Services Catalog',
        'GST Invoicing & Quotations',
        'Basic Expense Tracking',
        'Standard Email Support',
      ],
      cta: 'Start Starter Trial',
      planId: 'starter',
    },
    {
      name: 'Growth',
      price: '₹5,999',
      period: '/month',
      desc: 'Engineered for growing contractors, interior design studios, and wholesalers.',
      popular: true,
      features: [
        'Up to 15 Team Members',
        'Full Operations (Projects, Tasks, Materials)',
        'Inventory Alerts & Reorder Logs',
        'Business Intelligence & Profit Margin Reports',
        'Market Intelligence: Competitor Tracking',
        'Commodity Price Fluctuation Alerts',
        'Priority Phone & Chat Support',
      ],
      cta: 'Start Growth Trial',
      planId: 'growth',
    },
    {
      name: 'Enterprise',
      price: '₹14,999',
      period: '/month',
      desc: 'For high-turnover civil contractors, EPC firms, and multi-branch manufacturers.',
      popular: false,
      features: [
        'Unlimited Team Members',
        'Full 4 Pillars Architecture',
        'Opportunity Radar: Live CPWD & State Tenders',
        'AI Tender Match Scoring & Deadline Alerts',
        'Multi-Business Workspace Management',
        'Dedicated Key Account Manager',
        'Custom Data Migration & Training',
      ],
      cta: 'Start Enterprise Trial',
      planId: 'enterprise',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <Link href="/" className="inline-flex items-center gap-2 text-xs font-semibold text-indigo-600 dark:text-indigo-400 mb-8 hover:underline">
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </Link>

        <div className="text-center max-w-2xl mx-auto mb-16">
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight">Transparent, Value-Driven Pricing</h1>
          <p className="mt-4 text-slate-600 dark:text-slate-400 text-sm sm:text-base leading-relaxed">
            Choose the subscription plan that powers your operations. All plans include a 14-day free trial.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          {plans.map((p, idx) => (
            <div
              key={idx}
              className={`rounded-3xl p-8 relative flex flex-col justify-between transition-all ${
                p.popular
                  ? 'bg-white dark:bg-slate-900 border-2 border-indigo-600 shadow-xl shadow-indigo-600/10 scale-105 z-10'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs'
              }`}
            >
              {p.popular && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-indigo-600 text-white text-[11px] font-bold uppercase tracking-wider flex items-center gap-1 shadow-md">
                  <Sparkles className="w-3 h-3" />
                  <span>Most Popular</span>
                </div>
              )}

              <div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">{p.name}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 min-h-[36px]">{p.desc}</p>

                <div className="mt-6 flex items-baseline gap-1">
                  <span className="text-4xl font-black text-slate-900 dark:text-white">{p.price}</span>
                  <span className="text-xs text-slate-500 font-medium">{p.period}</span>
                </div>

                <div className="mt-8 space-y-3 pt-6 border-t border-slate-100 dark:border-slate-800">
                  {p.features.map((f, i) => (
                    <div key={i} className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300">
                      <Check className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-8 pt-4">
                <Link
                  href={`/register?plan=${p.planId}`}
                  className={`w-full inline-flex items-center justify-center py-3 px-4 rounded-xl font-bold text-xs transition-all ${
                    p.popular
                      ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-600/30'
                      : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-white'
                  }`}
                >
                  {p.cta}
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
