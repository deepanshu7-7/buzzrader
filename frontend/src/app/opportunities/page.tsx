'use client';

import React, { useState, useEffect } from 'react';
import AppLayout from '@/components/AppLayout';
import { useAuth } from '@/lib/AuthContext';
import { api } from '@/lib/api';
import { GovernmentTender } from '@/lib/types';
import {
  Radar,
  Search,
  Filter,
  Bookmark,
  Send,
  Calendar,
  Building,
  CheckCircle2,
  ExternalLink,
  Sparkles,
  Clock,
  Layers,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';

export default function OpportunitiesPage() {
  const { activeBusiness } = useAuth();
  const [tenders, setTenders] = useState<GovernmentTender[]>([]);
  const [metrics, setMetrics] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  // Filters
  const [authorityFilter, setAuthorityFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [stateFilter, setStateFilter] = useState('');
  const [bookmarkFilter, setBookmarkFilter] = useState('');

  // Selected Tender Details Modal
  const [selectedTender, setSelectedTender] = useState<GovernmentTender | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [tRes, mRes] = await Promise.all([
        api.listTenders({
          authority: authorityFilter || undefined,
          category: categoryFilter || undefined,
          state: stateFilter || undefined,
          bookmark_filter: bookmarkFilter || undefined,
        }),
        api.getOpportunityMetrics(),
      ]);
      setTenders(tRes);
      setMetrics(mRes);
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
  }, [activeBusiness, authorityFilter, categoryFilter, stateFilter, bookmarkFilter]);

  const handleAction = async (tenderId: number, action: 'saved' | 'applying' | 'dismissed' | 'new') => {
    try {
      await api.updateTenderAction(tenderId, action);
      fetchData();
      if (selectedTender && selectedTender.id === tenderId) {
        setSelectedTender((prev) => prev ? { ...prev, bookmark_status: action } : null);
      }
    } catch (err: any) {
      alert(err.message || 'Action failed');
    }
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                Opportunity Intelligence (Pillar D)
              </h1>
              <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800">
                Government Tender Radar
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Active procurement bids from CPWD, State PWDs, GeM, and Indian Railways algorithmically matched to {activeBusiness?.name}.
            </p>
          </div>
        </div>

        {/* Opportunity Pipeline Metrics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
            <span className="text-[11px] font-semibold text-slate-400">Total Scanned Tenders</span>
            <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">
              {metrics?.total_active_tenders || 0}
            </p>
            <p className="text-[10px] text-indigo-600 dark:text-indigo-400 mt-1 font-semibold">Across 5 National Portals</p>
          </div>

          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
            <span className="text-[11px] font-semibold text-slate-400">High Match Compatibility</span>
            <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
              {metrics?.high_match_opportunities || 0}
            </p>
            <p className="text-[10px] text-emerald-600 mt-1 font-semibold">&gt; 80% capability match</p>
          </div>

          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
            <span className="text-[11px] font-semibold text-slate-400">Active Bids in Preparation</span>
            <p className="text-2xl font-black text-amber-600 dark:text-amber-400 mt-1">
              {metrics?.active_applications || 0}
            </p>
            <p className="text-[10px] text-amber-600 mt-1 font-semibold">Marked as Applying</p>
          </div>

          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
            <span className="text-[11px] font-semibold text-slate-400">Pipeline Opportunity Value</span>
            <p className="text-2xl font-black text-indigo-600 dark:text-indigo-400 mt-1">
              ₹{((metrics?.pipeline_opportunity_value || 0) / 10000000).toFixed(2)} Cr
            </p>
            <p className="text-[10px] text-slate-400 mt-1 font-semibold">Saved + Applying bids</p>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-wrap gap-3 items-center justify-between">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {/* Bookmark pipeline filter */}
            <select
              value={bookmarkFilter}
              onChange={(e) => setBookmarkFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-semibold"
            >
              <option value="">All Pipeline Statuses</option>
              <option value="applying">Applying</option>
              <option value="saved">Bookmarked / Saved</option>
              <option value="new">New / Unreviewed</option>
            </select>

            <select
              value={authorityFilter}
              onChange={(e) => setAuthorityFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200"
            >
              <option value="">All Issuing Authorities</option>
              <option value="CPWD">Central Public Works Dept (CPWD)</option>
              <option value="PWD">State PWDs</option>
              <option value="GeM">GeM Portal / Indian Railways</option>
              <option value="BMRCL">Bangalore Metro (BMRCL)</option>
              <option value="Smart City">Smart City Mission</option>
            </select>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200"
            >
              <option value="">All Work Categories</option>
              <option value="civil_construction">Civil & Structural Works</option>
              <option value="interior_renovation">Interior Fitouts & Acoustic</option>
              <option value="material_supply">Material & Cable Procurement</option>
            </select>
          </div>
        </div>

        {/* Tenders Grid */}
        <div className="space-y-4">
          {tenders.length === 0 ? (
            <div className="p-12 text-center text-slate-400 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800">
              No government tenders found matching current filters.
            </div>
          ) : (
            tenders.map((t) => {
              const deadlineDate = new Date(t.submission_deadline);
              const daysLeft = Math.ceil((deadlineDate.getTime() - new Date().getTime()) / (1000 * 3600 * 24));
              const isUrgent = daysLeft <= 14;

              return (
                <div
                  key={t.id}
                  className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-600 transition-all shadow-xs"
                >
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                    {/* Main tender info */}
                    <div className="space-y-2 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">
                          {t.tender_id}
                        </span>
                        <span className="text-[11px] font-semibold text-slate-500">
                          &bull; {t.authority}
                        </span>
                        <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 font-medium capitalize">
                          {t.location_state} {t.location_city ? `(${t.location_city})` : ''}
                        </span>

                        {/* Match score pill */}
                        {t.match_score && (
                          <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold flex items-center gap-1 ${
                            t.match_score >= 85
                              ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                              : 'bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300'
                          }`}>
                            <Sparkles className="w-3 h-3" />
                            <span>{t.match_score}% Compatibility Match</span>
                          </span>
                        )}
                      </div>

                      <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                        {t.title}
                      </h3>

                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2">
                        {t.document_summary}
                      </p>

                      <div className="pt-2 flex flex-wrap items-center gap-6 text-xs font-semibold">
                        <div>
                          <span className="text-slate-400 font-normal">Estimated Tender Value: </span>
                          <span className="text-slate-900 dark:text-white font-black">
                            ₹{(t.estimated_value / 10000000).toFixed(2)} Cr
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 font-normal">EMD Deposit: </span>
                          <span className="text-slate-700 dark:text-slate-300">
                            ₹{t.emd_amount.toLocaleString('en-IN')}
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className={`w-3.5 h-3.5 ${isUrgent ? 'text-rose-500' : 'text-slate-400'}`} />
                          <span className={isUrgent ? 'text-rose-600 font-bold' : 'text-slate-600 dark:text-slate-400'}>
                            Deadline: {deadlineDate.toLocaleDateString()} ({daysLeft} days left)
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Actions on right */}
                    <div className="flex lg:flex-col items-center lg:items-end justify-between lg:justify-start gap-2 pt-4 lg:pt-0 border-t lg:border-t-0 border-slate-100 dark:border-slate-800">
                      <div className="flex items-center gap-2">
                        {t.bookmark_status === 'applying' ? (
                          <span className="px-3 py-1.5 rounded-xl bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 text-xs font-bold flex items-center gap-1.5">
                            <Send className="w-3.5 h-3.5" />
                            <span>In Preparation</span>
                          </span>
                        ) : (
                          <button
                            onClick={() => handleAction(t.id, 'applying')}
                            className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition-all flex items-center gap-1.5"
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span>Prepare Bid</span>
                          </button>
                        )}

                        <button
                          onClick={() => handleAction(t.id, t.bookmark_status === 'saved' ? 'new' : 'saved')}
                          className={`p-1.5 rounded-xl border text-xs font-semibold transition-colors ${
                            t.bookmark_status === 'saved'
                              ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950 text-indigo-600'
                              : 'border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500'
                          }`}
                          title="Bookmark Tender"
                        >
                          <Bookmark className={`w-4 h-4 ${t.bookmark_status === 'saved' ? 'fill-indigo-600' : ''}`} />
                        </button>
                      </div>

                      {t.portal_url && (
                        <a
                          href={t.portal_url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-indigo-600"
                        >
                          <span>Official Portal</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </AppLayout>
  );
}
