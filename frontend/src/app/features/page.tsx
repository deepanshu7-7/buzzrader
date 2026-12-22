import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo';
import { Radar, ArrowLeft, Check, Briefcase, BarChart3, TrendingUp, ShieldCheck, ArrowRight } from 'lucide-react';

export const metadata: Metadata = buildPageMetadata({
  title: 'Features',
  description:
    'Explore bizradar features: Customer CRM, GST invoicing & quotations, project management, profit analytics, competitor price radar, and CPWD/GeM government tender alerts.',
  path: '/features',
});

export default function FeaturesPage() {
  const sections = [
    {
      title: 'Pillar A: Business Management',
      desc: 'Everything required to execute daily operations cleanly and compliantly.',
      items: [
        'Customer CRM with full 360 engagement, invoicing, and quotation histories',
        'Products, services, and raw materials catalog with custom units (pcs, kg, sqft, meters)',
        'Multi-stage Project Management with task assignments, priority levels, and progress bars',
        'Quotations with live tax and discount computation, convertible to Invoices with 1-click',
        'GST Compliant Invoices with automated status updates (paid, partially paid, unpaid, overdue)',
        'Expense tracking linked directly to projects and registered suppliers',
        'Inventory stock alert thresholds and reorder logs',
      ],
    },
    {
      title: 'Pillar B: Business Intelligence',
      desc: 'Actionable financial reporting and profit performance metrics.',
      items: [
        'Automated Net Operating Result (Revenue minus Expenses)',
        'Project profit margin analysis with percentage yield calculation',
        'Category expense breakdown distribution',
        'Six-month dynamic financial trajectory charts',
        'Overdue payment reminders and debtor risk scoring',
      ],
    },
    {
      title: 'Pillar C: Market Intelligence',
      desc: 'External visibility into pricing trends and local competitors.',
      items: [
        'Regional commodity tracker for TMT Steel, OPC Cement, RMC, and Copper Wires',
        'Competitor profiling with pricing tiers, market share estimates, and strengths',
        'Margin opportunity notifications when market price changes create a pricing advantage',
        'Regional average, min, and max price spreads',
      ],
    },
    {
      title: 'Pillar D: Opportunity Intelligence',
      desc: 'Government tenders and commercial bids tailored to your capability.',
      items: [
        'Live indexes of CPWD, State PWDs, NHAI, GeM, and Smart Cities tenders',
        'AI Match Score (0-100%) based on business trade and state presence',
        'EMD amount, submission deadlines, and document requirement summaries',
        'Pipeline workflow: Save, Mark as Applying, and Track status',
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
        <Link href="/" className="inline-flex items-center gap-2 text-xs font-semibold text-indigo-600 dark:text-indigo-400 mb-8 hover:underline">
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </Link>

        <div className="text-center max-w-3xl mx-auto mb-16">
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight">Full Platform Feature Matrix</h1>
          <p className="mt-4 text-slate-600 dark:text-slate-400 text-sm sm:text-base leading-relaxed">
            BizRadar brings enterprise-grade management and intelligence to contractors, designers, retailers, and wholesalers.
          </p>
        </div>

        <div className="space-y-8 mb-16">
          {sections.map((sec, idx) => (
            <div key={idx} className="p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-1">{sec.title}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">{sec.desc}</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {sec.items.map((it, i) => (
                  <div key={i} className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300">
                    <Check className="w-4 h-4 text-indigo-600 flex-shrink-0 mt-0.5" />
                    <span>{it}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="text-center">
          <Link
            href="/register"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-indigo-600 text-white font-bold text-sm shadow-lg shadow-indigo-600/30 hover:bg-indigo-700 transition-all"
          >
            <span>Start Using BizRadar Free</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
