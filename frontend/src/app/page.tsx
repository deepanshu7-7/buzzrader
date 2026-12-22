import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { buildPageMetadata, SITE_URL, SITE_NAME, DEFAULT_DESCRIPTION } from '@/lib/seo';
import {
  Radar,
  ArrowRight,
  TrendingUp,
  Briefcase,
  ShieldCheck,
  Building,
  CheckCircle2,
  BarChart3,
  Search,
  Sparkles,
  ChevronRight,
  Layers,
  FileCheck,
  Lock,
  Globe,
  Zap,
} from 'lucide-react';

export const metadata: Metadata = buildPageMetadata({
  title: 'bizradar',
  absoluteTitle: true,
  description: DEFAULT_DESCRIPTION,
  path: '/',
});

export default function HomePage() {
  const pillars = [
    {
      id: 'A',
      title: 'Business Management',
      subtitle: 'Operations & ERP',
      description: 'End-to-end management for Indian businesses: CRM, Projects, GST Invoicing (CGST/SGST/IGST), Quotations, Expenses, Multi-location Inventory, and Suppliers.',
      icon: Briefcase,
      color: 'from-blue-600 to-indigo-600',
      badge: 'Core Operations',
      features: ['GST compliant E-Invoicing & Quotes', 'Project task & budget tracking', 'Inventory reorder & purchase alerts', 'Full customer 360 history'],
    },
    {
      id: 'B',
      title: 'Business Intelligence',
      subtitle: 'Analytics & Reporting',
      description: 'Real-time profit and loss metrics, cash flow visibility, project margin analysis, revenue vs. expense forecasting, and automated executive dashboards.',
      icon: BarChart3,
      color: 'from-indigo-600 to-purple-600',
      badge: 'BI & Analytics',
      features: ['Real-time Net Operating Results', 'Project profitability margins', 'Expense category breakdowns', '6-Month revenue growth trajectories'],
    },
    {
      id: 'C',
      title: 'Market Intelligence',
      subtitle: 'Pricing & Competitors',
      description: 'Monitor competitor pricing tiers, track regional commodity and material price fluctuations (Steel, Cement, Cables), and spot margin opportunities before rivals.',
      icon: TrendingUp,
      color: 'from-emerald-600 to-teal-600',
      badge: 'Market Radar',
      features: ['Live commodity price indexes', 'Competitor strengths & pricing tiers', 'Price increase / decrease alerts', 'Margin optimization recommendations'],
    },
    {
      id: 'D',
      title: 'Opportunity Intelligence',
      subtitle: 'Govt Tenders & Bids',
      description: 'AI-assisted government tender radar across CPWD, State PWDs, Indian Railways, GeM Portal, and Smart City missions, matched to your business capability.',
      icon: Radar,
      color: 'from-amber-500 to-rose-600',
      badge: 'Opportunity Radar',
      features: ['Automated 0-100% eligibility scoring', 'CPWD, PWD & GeM portal scanning', 'Tender document & deadline alerts', 'Integrated bidding pipeline'],
    },
  ];

  const categories = [
    { name: 'Construction Contractors', desc: 'Manage civil projects, subcontractors, heavy materials, and CPWD tenders.', icon: Building },
    { name: 'Interior Designers', desc: 'Track custom design milestones, client approvals, fitout quotations, and finishes.', icon: Layers },
    { name: 'Electrical Shops', desc: 'Fast inventory barcode tracking, wire & switchgear margin monitoring, and wholesale billing.', icon: Zap },
    { name: 'Wholesalers & Distributors', desc: 'Bulk volume pricing, B2B credit ledger, freight expense tracking, and GST e-way bills.', icon: Globe },
    { name: 'Small Manufacturers', desc: 'Raw material procurement, production batch costs, supplier rating, and dispatch invoicing.', icon: Layers },
    { name: 'Service Businesses', desc: 'Client engagement tracking, milestone-based billing, staff task assignment, and expenses.', icon: ShieldCheck },
  ];

  const faqs = [
    {
      q: 'Can one account manage multiple businesses?',
      a: 'Yes. BizRadar is designed with a true multi-tenant architecture. One user account can own, switch between, or participate in multiple distinct business workspaces with strictly isolated tenant data.',
    },
    {
      q: 'How does the Government Tender matching work?',
      a: 'BizRadar indexes real public tenders from Indian portals (CPWD, GeM, State PWDs) and evaluates compatibility scores based on your business category, state registration, and budget scale.',
    },
    {
      q: 'Does BizRadar support Indian GST rates and rules?',
      a: 'Yes, full GST support is built into invoicing and quotations. It calculates intra-state (CGST + SGST) and inter-state (IGST) breakdowns, verifies 15-character GSTINs, and records payments.',
    },
    {
      q: 'Can different business types customize visible modules?',
      a: 'Absolutely. An electrical shop can turn off project task management and focus on products and price monitoring, while an interior designer or contractor can enable full project lifecycle modules.',
    },
  ];

  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${SITE_URL}/#organization`,
        name: SITE_NAME,
        url: SITE_URL,
        logo: `${SITE_URL}/apple-icon.png`,
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: SITE_URL,
        name: SITE_NAME,
        description: DEFAULT_DESCRIPTION,
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      {
        '@type': 'SoftwareApplication',
        name: SITE_NAME,
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Web',
        description: DEFAULT_DESCRIPTION,
        url: SITE_URL,
        offers: {
          '@type': 'AggregateOffer',
          priceCurrency: 'INR',
          lowPrice: '2499',
          highPrice: '5999',
        },
      },
      {
        '@type': 'FAQPage',
        mainEntity: faqs.map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.a,
          },
        })),
      },
    ],
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 selection:bg-indigo-500 selection:text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      {/* Public Navbar */}
      <nav className="border-b border-slate-200/80 dark:border-slate-800/80 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-cyan-400 flex items-center justify-center text-white shadow-md shadow-indigo-500/20">
              <Radar className="w-6 h-6 animate-pulse" />
            </div>
            <div className="flex flex-col">
              <span className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-slate-900 to-indigo-950 dark:from-white dark:to-slate-200 bg-clip-text text-transparent">
                BizRadar
              </span>
              <span className="text-[10px] text-indigo-600 dark:text-indigo-400 font-semibold tracking-wider uppercase">
                India Enterprise SaaS
              </span>
            </div>
          </Link>

          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600 dark:text-slate-300">
            <Link href="#pillars" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
              The 4 Pillars
            </Link>
            <Link href="#categories" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
              Industries
            </Link>
            <Link href="/features" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
              Features
            </Link>
            <Link href="/pricing" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
              Pricing
            </Link>
            <Link href="/about" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
              About
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:text-indigo-600 transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="px-4 py-2 text-sm font-semibold rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-600/25 transition-all"
            >
              Start Free Trial
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-20 pb-28 overflow-hidden">
        {/* Subtle background glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-gradient-to-tr from-indigo-500/15 via-cyan-400/15 to-transparent rounded-full blur-3xl -z-10 pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-indigo-200 dark:border-indigo-900 bg-indigo-50/80 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-xs font-semibold mb-8 shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
            <span>Next-Generation Business & Market Intelligence for India</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-black text-slate-900 dark:text-white tracking-tight leading-[1.15] max-w-4xl mx-auto">
            Manage your business.{' '}
            <span className="bg-gradient-to-r from-indigo-600 via-indigo-500 to-cyan-500 bg-clip-text text-transparent">
              Monitor your market.
            </span>{' '}
            Find your next opportunity.
          </h1>

          <p className="mt-6 text-lg sm:text-xl text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
            BizRadar unifies daily ERP operations, GST compliance, real-time competitor tracking, and government tender opportunities into one configurable multi-tenant SaaS platform.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/register"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl font-bold text-sm text-white bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-600/30 transition-all hover:scale-[1.02]"
            >
              <span>Get Started Free</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/login"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl font-bold text-sm text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700 shadow-xs transition-all"
            >
              <span>Explore Live Demo</span>
            </Link>
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-center gap-8 text-xs font-medium text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Full GST Invoicing Compliance</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>CPWD & State PWD Tender Radar</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Multi-Tenant Enterprise Isolation</span>
            </div>
          </div>
        </div>
      </section>

      {/* The Four Pillars Section */}
      <section id="pillars" className="py-24 bg-white dark:bg-slate-900 border-y border-slate-200/80 dark:border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest">
              Core Architecture
            </h2>
            <p className="mt-3 text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              The Four Strategic Pillars of BizRadar
            </p>
            <p className="mt-4 text-slate-600 dark:text-slate-400 text-sm sm:text-base leading-relaxed">
              Traditional ERP systems stop at internal operations. BizRadar extends outward into regional market tracking and public revenue opportunities.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {pillars.map((p) => {
              const Icon = p.icon;
              return (
                <div
                  key={p.id}
                  className="rounded-3xl p-8 bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 hover:border-indigo-300 dark:hover:border-indigo-600 transition-all shadow-xs hover:shadow-md flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-6">
                      <div className={`w-12 h-12 rounded-2xl bg-gradient-to-tr ${p.color} text-white flex items-center justify-center shadow-md`}>
                        <Icon className="w-6 h-6" />
                      </div>
                      <span className="text-xs font-bold px-3 py-1 rounded-full bg-slate-200/60 dark:bg-slate-700/60 text-slate-700 dark:text-slate-300">
                        {p.badge}
                      </span>
                    </div>

                    <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                      Pillar {p.id}: {p.title}
                    </h3>
                    <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wide mt-1">
                      {p.subtitle}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-3 leading-relaxed">
                      {p.description}
                    </p>

                    <div className="mt-6 space-y-2.5">
                      {p.features.map((f, i) => (
                        <div key={i} className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 font-medium">
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                          <span>{f}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-8 pt-4 border-t border-slate-200/60 dark:border-slate-700/60">
                    <Link
                      href="/register"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300"
                    >
                      <span>Explore Pillar Capabilities</span>
                      <ChevronRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Target Industries Section */}
      <section id="categories" className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest">
              Configurable Industry Workflows
            </h2>
            <p className="mt-3 text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              One Shared Platform. Configurable to Your Trade.
            </p>
            <p className="mt-4 text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
              BizRadar adapts its modules dynamically. Contractors see site tasks and concrete batches; retailers see SKUs and point-of-sale invoices.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((c, i) => {
              const Icon = c.icon;
              return (
                <div
                  key={i}
                  className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-600 transition-all shadow-xs"
                >
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h4 className="font-bold text-base text-slate-900 dark:text-white">{c.name}</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">{c.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Testimonials Placeholders Section */}
      <section className="py-20 bg-slate-100/60 dark:bg-slate-900/40 border-y border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="text-[11px] font-semibold tracking-wider uppercase px-3 py-1 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
            Customer Pilot Program Feedback [Illustrative Preview]
          </span>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-4">
            Built for High-Growth Indian Enterprises
          </h3>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed italic">
                &ldquo;The CPWD tender alert feature alone saved us days of manual scanning. We submitted our bid for the Central Secretariat MEP revamp within 48 hours of notification.&rdquo;
              </p>
              <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-xs">
                  RS
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900 dark:text-white">Rajesh Sharma</p>
                  <p className="text-[10px] text-slate-500">Managing Director, Apex Infra</p>
                </div>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed italic">
                &ldquo;Handling high-end interior quotations with instant conversion into GST invoices without recalculating CGST and SGST has completely organized our studio billing.&rdquo;
              </p>
              <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-purple-600 text-white flex items-center justify-center font-bold text-xs">
                  AV
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900 dark:text-white">Ananya Verma</p>
                  <p className="text-[10px] text-slate-500">Principal Architect, Vogue Spaces</p>
                </div>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed italic">
                &ldquo;The regional wire and cable price tracker keeps us ahead of competitor price changes. We adjusted our stock reorders right before commodity prices jumped.&rdquo;
              </p>
              <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-cyan-600 text-white flex items-center justify-center font-bold text-xs">
                  VP
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900 dark:text-white">Vikram Patel</p>
                  <p className="text-[10px] text-slate-500">Commercial Head, ElectroBharat</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-24">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest">
              Frequently Asked Questions
            </h2>
            <p className="mt-3 text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Everything you need to know about BizRadar
            </p>
          </div>

          <div className="space-y-4">
            {faqs.map((f, i) => (
              <div key={i} className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <h4 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">{f.q}</h4>
                <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{f.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 text-xs py-16 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 md:grid-cols-5 gap-8">
          <div className="col-span-2">
            <div className="flex items-center gap-2 text-white font-extrabold text-lg">
              <Radar className="w-5 h-5 text-indigo-400" />
              <span>BizRadar</span>
            </div>
            <p className="mt-3 text-xs text-slate-400 leading-relaxed max-w-sm">
              Manage your business. Monitor your market. Find your next opportunity. The comprehensive multi-tenant SaaS for India.
            </p>
            <p className="mt-4 text-[11px] text-slate-500">
              © {new Date().getFullYear()} BizRadar Technologies India Pvt Ltd. All rights reserved.
            </p>
          </div>

          <div>
            <h5 className="font-bold text-white mb-3">Product Pillars</h5>
            <ul className="space-y-2">
              <li><Link href="#pillars" className="hover:text-white">Business Management</Link></li>
              <li><Link href="#pillars" className="hover:text-white">Business Intelligence</Link></li>
              <li><Link href="#pillars" className="hover:text-white">Market Intelligence</Link></li>
              <li><Link href="#pillars" className="hover:text-white">Opportunity Radar</Link></li>
            </ul>
          </div>

          <div>
            <h5 className="font-bold text-white mb-3">Company</h5>
            <ul className="space-y-2">
              <li><Link href="/about" className="hover:text-white">About Us</Link></li>
              <li><Link href="/features" className="hover:text-white">Features</Link></li>
              <li><Link href="/pricing" className="hover:text-white">Pricing</Link></li>
              <li><Link href="/contact" className="hover:text-white">Contact Sales</Link></li>
            </ul>
          </div>

          <div>
            <h5 className="font-bold text-white mb-3">Legal & Security</h5>
            <ul className="space-y-2">
              <li><Link href="/privacy" className="hover:text-white">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-white">Terms & Conditions</Link></li>
              <li><span className="text-slate-600">Row-Level Security</span></li>
              <li><span className="text-slate-600">GST Compliance</span></li>
            </ul>
          </div>
        </div>
      </footer>
    </div>
  );
}
