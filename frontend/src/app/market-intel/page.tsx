'use client';

import React, { useState, useEffect } from 'react';
import AppLayout from '@/components/AppLayout';
import { useAuth } from '@/lib/AuthContext';
import { api } from '@/lib/api';
import { Competitor, MarketPriceTrack } from '@/lib/types';
import {
  TrendingUp,
  Plus,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
  Sparkles,
  ShieldCheck,
  Building2,
  AlertCircle,
  X,
  Target,
} from 'lucide-react';

export default function MarketIntelPage() {
  const { activeBusiness } = useAuth();
  const [summary, setSummary] = useState<any | null>(null);
  const [competitors, setCompetitors] = useState<Competitor[]>([]);
  const [priceTracks, setPriceTracks] = useState<MarketPriceTrack[]>([]);
  const [loading, setLoading] = useState(true);

  // Add Competitor modal
  const [compModalOpen, setCompModalOpen] = useState(false);
  const [compName, setCompName] = useState('');
  const [compCity, setCompCity] = useState('');
  const [compSegment, setCompSegment] = useState('');
  const [compTier, setCompTier] = useState<'budget' | 'mid' | 'premium'>('mid');
  const [compStrengths, setCompStrengths] = useState('');
  const [compWeaknesses, setCompWeaknesses] = useState('');
  const [compShare, setCompShare] = useState('');

  // Add Price Track modal
  const [trackModalOpen, setTrackModalOpen] = useState(false);
  const [prodName, setProdName] = useState('');
  const [category, setCategory] = useState('Steel');
  const [region, setRegion] = useState('Delhi-NCR / Haryana');
  const [ourPrice, setOurPrice] = useState<number>(0);
  const [marketAvg, setMarketAvg] = useState<number>(0);
  const [marketMin, setMarketMin] = useState<number>(0);
  const [marketMax, setMarketMax] = useState<number>(0);
  const [unit, setUnit] = useState('kg');
  const [trend, setTrend] = useState<'increasing' | 'stable' | 'decreasing'>('stable');

  const fetchData = async () => {
    try {
      setLoading(true);
      const [sumRes, compRes, priceRes] = await Promise.all([
        api.getMarketSummary(),
        api.listCompetitors(),
        api.listPriceTracks(),
      ]);
      setSummary(sumRes);
      setCompetitors(compRes);
      setPriceTracks(priceRes);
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

  const handleAddCompetitor = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.addCompetitor({
        name: compName,
        city: compCity,
        market_segment: compSegment,
        pricing_tier: compTier,
        strengths: compStrengths,
        weaknesses: compWeaknesses,
        estimated_share: compShare,
      });
      setCompModalOpen(false);
      setCompName('');
      setCompCity('');
      setCompSegment('');
      setCompStrengths('');
      setCompWeaknesses('');
      setCompShare('');
      fetchData();
    } catch (err: any) {
      alert(err.message || 'Failed to add competitor');
    }
  };

  const handleAddPriceTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.addPriceTrack({
        product_name: prodName,
        category,
        region,
        our_price: Number(ourPrice),
        market_avg_price: Number(marketAvg),
        market_min_price: Number(marketMin),
        market_max_price: Number(marketMax),
        unit,
        price_trend: trend,
      });
      setTrackModalOpen(false);
      setProdName('');
      setOurPrice(0);
      setMarketAvg(0);
      setMarketMin(0);
      setMarketMax(0);
      fetchData();
    } catch (err: any) {
      alert(err.message || 'Failed to add price tracker');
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
                Market Intelligence (Pillar C)
              </h1>
              <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-400 border border-teal-200 dark:border-teal-800">
                Live Pricing Radar
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              External visibility: Track regional material price spreads, competitor pricing tiers, and margin opportunities.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setTrackModalOpen(true)}
              className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1.5 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Track Commodity</span>
            </button>
            <button
              onClick={() => setCompModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md shadow-indigo-600/30 flex items-center gap-1.5 transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Competitor</span>
            </button>
          </div>
        </div>

        {/* Strategic Analysis Callout */}
        {summary?.competitive_advantages?.length > 0 && (
          <div className="p-5 rounded-3xl bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-950/40 dark:to-teal-950/40 border border-emerald-200 dark:border-emerald-800/60 flex items-start gap-3.5">
            <Sparkles className="w-5 h-5 text-emerald-600 dark:text-emerald-400 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="text-xs font-bold text-emerald-900 dark:text-emerald-200 uppercase tracking-wide">
                Competitive Margin Opportunities Identified
              </h4>
              <div className="mt-2 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-emerald-800 dark:text-emerald-300">
                {summary.competitive_advantages.map((adv: any, i: number) => (
                  <div key={i} className="p-3 rounded-xl bg-white/70 dark:bg-slate-900/60 border border-emerald-100 dark:border-emerald-900">
                    <span className="font-bold">{adv.product}:</span> {adv.note} (Our Rate: ₹{adv.our_price} vs Regional Avg: ₹{adv.market_avg})
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Commodity Prices Matrix */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
          <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Regional Material Commodity Price Tracker
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Benchmark your procurement and selling rates against regional market averages.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 font-bold uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-4">Commodity / Material</th>
                  <th className="px-6 py-4">Region</th>
                  <th className="px-6 py-4">Our Quoted Rate</th>
                  <th className="px-6 py-4">Regional Market Average</th>
                  <th className="px-6 py-4">Market Spread (Min - Max)</th>
                  <th className="px-6 py-4">Trend Indicator</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
                {priceTracks.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                      No price trackers configured. Click Track Commodity above.
                    </td>
                  </tr>
                ) : (
                  priceTracks.map((pt) => {
                    const isLower = pt.our_price < pt.market_avg_price;
                    return (
                      <tr key={pt.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="px-6 py-4">
                          <p className="font-bold text-slate-900 dark:text-white">{pt.product_name}</p>
                          <p className="text-[10px] text-slate-400">{pt.category || 'Commodity'}</p>
                        </td>
                        <td className="px-6 py-4 text-slate-700 dark:text-slate-300">
                          {pt.region}
                        </td>
                        <td className="px-6 py-4">
                          <span className="font-black text-sm text-slate-900 dark:text-white">
                            ₹{pt.our_price} / {pt.unit}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="font-bold text-slate-700 dark:text-slate-300">
                            ₹{pt.market_avg_price} / {pt.unit}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-slate-500 font-mono">
                          ₹{pt.market_min_price} &ndash; ₹{pt.market_max_price}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            pt.price_trend === 'increasing'
                              ? 'bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-400'
                              : pt.price_trend === 'decreasing'
                              ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                          }`}>
                            {pt.price_trend === 'increasing' && <ArrowUpRight className="w-3 h-3" />}
                            {pt.price_trend === 'decreasing' && <ArrowDownRight className="w-3 h-3" />}
                            {pt.price_trend === 'stable' && <Minus className="w-3 h-3" />}
                            <span>{pt.price_trend}</span>
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Competitor Radar Section */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Competitor Profiles & Strategic Intelligence
              </h3>
              <p className="text-xs text-slate-500">
                Monitored rivals in your trade and territory.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {competitors.length === 0 ? (
              <div className="col-span-3 p-12 text-center text-slate-400 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800">
                No competitors monitored yet. Click Add Competitor to build your market radar.
              </div>
            ) : (
              competitors.map((c) => (
                <div
                  key={c.id}
                  className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                        {c.city || 'Regional'}
                      </span>
                      <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                        c.pricing_tier === 'premium'
                          ? 'bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300'
                          : c.pricing_tier === 'budget'
                          ? 'bg-amber-100 dark:bg-amber-950 text-amber-700'
                          : 'bg-blue-100 dark:bg-blue-950 text-blue-700'
                      }`}>
                        {c.pricing_tier} Tier
                      </span>
                    </div>

                    <h4 className="font-bold text-base text-slate-900 dark:text-white">{c.name}</h4>
                    <p className="text-xs text-slate-500 mt-0.5 font-medium">{c.market_segment || 'General Contractor'}</p>

                    <div className="mt-4 space-y-2 text-xs">
                      {c.strengths && (
                        <div>
                          <span className="font-bold text-emerald-600 dark:text-emerald-400 block text-[10px] uppercase">
                            Key Strengths
                          </span>
                          <p className="text-slate-600 dark:text-slate-400 leading-relaxed mt-0.5">{c.strengths}</p>
                        </div>
                      )}
                      {c.weaknesses && (
                        <div>
                          <span className="font-bold text-rose-600 dark:text-rose-400 block text-[10px] uppercase">
                            Identified Weaknesses
                          </span>
                          <p className="text-slate-600 dark:text-slate-400 leading-relaxed mt-0.5">{c.weaknesses}</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {c.estimated_share && (
                    <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs font-semibold text-slate-500">
                      Market Share: <span className="text-slate-900 dark:text-white font-bold">{c.estimated_share}</span>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Add Competitor Modal */}
        {compModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
            <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-3xl p-6 shadow-2xl border border-slate-200 dark:border-slate-800 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Add Competitor Profile
                </h3>
                <button onClick={() => setCompModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleAddCompetitor} className="mt-4 space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold mb-1">Competitor Name *</label>
                  <input
                    required
                    type="text"
                    value={compName}
                    onChange={(e) => setCompName(e.target.value)}
                    placeholder="e.g. Larsen & Toubro Infra Division"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold mb-1">City / Region</label>
                    <input
                      type="text"
                      value={compCity}
                      onChange={(e) => setCompCity(e.target.value)}
                      placeholder="Delhi NCR"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Pricing Tier</label>
                    <select
                      value={compTier}
                      onChange={(e: any) => setCompTier(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                    >
                      <option value="budget">Budget (Aggressive Low Bids)</option>
                      <option value="mid">Mid-Market (Balanced)</option>
                      <option value="premium">Premium (Brand Heritage)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">Market Segment</label>
                  <input
                    type="text"
                    value={compSegment}
                    onChange={(e) => setCompSegment(e.target.value)}
                    placeholder="Institutional commercial, luxury residential, MEP"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">Competitive Strengths</label>
                  <textarea
                    rows={2}
                    value={compStrengths}
                    onChange={(e) => setCompStrengths(e.target.value)}
                    placeholder="Large fleet of self-owned equipment, strong balance sheet..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">Identified Vulnerabilities</label>
                  <textarea
                    rows={2}
                    value={compWeaknesses}
                    onChange={(e) => setCompWeaknesses(e.target.value)}
                    placeholder="Slower turnaround on sub-50Cr projects, higher site overheads..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  />
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setCompModalOpen(false)}
                    className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md shadow-indigo-600/30"
                  >
                    Save Competitor Profile
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Add Price Track Modal */}
        {trackModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
            <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-3xl p-6 shadow-2xl border border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                  Track Material Commodity
                </h3>
                <button onClick={() => setTrackModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleAddPriceTrack} className="mt-4 space-y-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Commodity / Item Name *</label>
                  <input
                    required
                    type="text"
                    value={prodName}
                    onChange={(e) => setProdName(e.target.value)}
                    placeholder="e.g. TMT Steel Bars Fe 550D (16mm)"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Category</label>
                    <input
                      type="text"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      placeholder="Steel, Cement, Cables"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Target Region</label>
                    <input
                      type="text"
                      value={region}
                      onChange={(e) => setRegion(e.target.value)}
                      placeholder="Delhi-NCR / Haryana"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold mb-1">Our Rate (₹)</label>
                    <input
                      type="number"
                      step="any"
                      value={ourPrice}
                      onChange={(e) => setOurPrice(Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold text-indigo-600"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold mb-1">Market Avg (₹)</label>
                    <input
                      type="number"
                      step="any"
                      value={marketAvg}
                      onChange={(e) => setMarketAvg(Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold mb-1">Market Min (₹)</label>
                    <input
                      type="number"
                      step="any"
                      value={marketMin}
                      onChange={(e) => setMarketMin(Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold mb-1">Market Max (₹)</label>
                    <input
                      type="number"
                      step="any"
                      value={marketMax}
                      onChange={(e) => setMarketMax(Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                    />
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setTrackModalOpen(false)}
                    className="px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs"
                  >
                    Save Tracker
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
