'use client';

import { Search, RefreshCw, SlidersHorizontal, X, ChevronLeft, ChevronRight, Rocket, Loader2 } from 'lucide-react';
import { useState, useEffect, useCallback, useRef } from 'react';
import InternshipCard from '@/components/InternshipCard';

interface Filters {
  search: string;
  skill: string;
  location: string;
  remote: string;
  stipend_min: string;
  stipend_max: string;
  source: string;
}

interface ApiResponse {
  internships: any[];
  pagination: { total: number; page: number; limit: number; total_pages: number };
  filters: { skills: string[]; locations: string[]; sources: string[] };
}

export default function Home() {
  const [data, setData] = useState<ApiResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState<Filters>({
    search: '', skill: '', location: '', remote: '', stipend_min: '', stipend_max: '', source: ''
  });
  const [showFilters, setShowFilters] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchInternships = useCallback(async (p: number, f: Filters) => {
    setLoading(true);
    const params = new URLSearchParams();
    params.set('page', String(p));
    params.set('limit', '12');
    if (f.search) params.set('search', f.search);
    if (f.skill) params.set('skill', f.skill);
    if (f.location) params.set('location', f.location);
    if (f.remote) params.set('remote', f.remote);
    if (f.stipend_min) params.set('stipend_min', f.stipend_min);
    if (f.stipend_max) params.set('stipend_max', f.stipend_max);
    if (f.source) params.set('source', f.source);

    try {
      const res = await fetch(`/api/internships?${params}`);
      const json = await res.json();
      setData(json);
    } catch {
      // silent fail
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInternships(page, filters);
  }, [page, filters, fetchInternships]);

  const updateFilter = (key: string, value: string) => {
    setPage(1);
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleSearch = (value: string) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      updateFilter('search', value);
    }, 300);
  };

  const clearFilters = () => {
    setFilters({ search: '', skill: '', location: '', remote: '', stipend_min: '', stipend_max: '', source: '' });
    setPage(1);
  };

  const activeFilterCount = Object.values(filters).filter(v => v !== '').length;

  const handleStatusChange = async (id: string | number, status: string) => {
    try {
      await fetch('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ internship_id: id, status }),
      });
    } catch {
      // silent
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await fetch('/api/scrape', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ source: 'seed' }) });
      await fetchInternships(1, filters);
    } catch {
      // silent
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-2">
          <div>
            <h1 className="text-2xl font-bold text-white">
              <span className="neon-cyan glow-cyan">InternHub</span>
              <span className="text-gray-500 ml-2 text-lg font-normal"> Indian Student Internship Board</span>
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Find real internships from top Indian companies. Updated daily.
            </p>
          </div>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 hover:bg-cyan-500/20 transition-all text-sm disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            {refreshing ? 'Refreshing...' : 'Refresh Data'}
          </button>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="mb-6 space-y-3">
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input
              ref={searchRef}
              type="text"
              placeholder="Search by role, company, or keyword..."
              onChange={(e) => handleSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#12121a] border border-[#1e1e2e] text-sm text-gray-200 placeholder-gray-600 focus:outline-none focus:border-cyan-500/30 focus:ring-1 focus:ring-cyan-500/20 transition-all"
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg border text-sm transition-all ${
              showFilters || activeFilterCount > 0
                ? 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400'
                : 'bg-[#12121a] border-[#1e1e2e] text-gray-400 hover:text-gray-200'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filters
            {activeFilterCount > 0 && (
              <span className="w-5 h-5 rounded-full bg-cyan-500 text-white text-[10px] flex items-center justify-center">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>

        {/* Expanded Filters */}
        {showFilters && (
          <div className="bg-[#12121a] border border-[#1e1e2e] rounded-xl p-4 fade-in">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div>
                <label className="text-[10px] uppercase tracking-wider text-gray-500 mb-1 block">Skill</label>
                <select
                  value={filters.skill}
                  onChange={(e) => updateFilter('skill', e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#0a0a0f] border border-[#1e1e2e] text-sm text-gray-300 focus:outline-none focus:border-cyan-500/30"
                >
                  <option value="">All Skills</option>
                  {data?.filters.skills.map((s: string) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-[10px] uppercase tracking-wider text-gray-500 mb-1 block">Location</label>
                <select
                  value={filters.location}
                  onChange={(e) => updateFilter('location', e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#0a0a0f] border border-[#1e1e2e] text-sm text-gray-300 focus:outline-none focus:border-cyan-500/30"
                >
                  <option value="">All Locations</option>
                  {data?.filters.locations.map((l: string) => (
                    <option key={l} value={l}>{l}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-[10px] uppercase tracking-wider text-gray-500 mb-1 block">Remote</label>
                <select
                  value={filters.remote}
                  onChange={(e) => updateFilter('remote', e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#0a0a0f] border border-[#1e1e2e] text-sm text-gray-300 focus:outline-none focus:border-cyan-500/30"
                >
                  <option value="">Any</option>
                  <option value="true">Remote Only</option>
                  <option value="false">On-site Only</option>
                </select>
              </div>
              <div>
                <label className="text-[10px] uppercase tracking-wider text-gray-500 mb-1 block">Source</label>
                <select
                  value={filters.source}
                  onChange={(e) => updateFilter('source', e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#0a0a0f] border border-[#1e1e2e] text-sm text-gray-300 focus:outline-none focus:border-cyan-500/30"
                >
                  <option value="">All Sources</option>
                  {data?.filters.sources.map((s: string) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-[10px] uppercase tracking-wider text-gray-500 mb-1 block">Min Stipend</label>
                <input
                  type="number"
                  placeholder="0"
                  value={filters.stipend_min}
                  onChange={(e) => updateFilter('stipend_min', e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#0a0a0f] border border-[#1e1e2e] text-sm text-gray-300 placeholder-gray-600 focus:outline-none focus:border-cyan-500/30"
                />
              </div>
              <div>
                <label className="text-[10px] uppercase tracking-wider text-gray-500 mb-1 block">Max Stipend</label>
                <input
                  type="number"
                  placeholder="No limit"
                  value={filters.stipend_max}
                  onChange={(e) => updateFilter('stipend_max', e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#0a0a0f] border border-[#1e1e2e] text-sm text-gray-300 placeholder-gray-600 focus:outline-none focus:border-cyan-500/30"
                />
              </div>
            </div>
            {activeFilterCount > 0 && (
              <button
                onClick={clearFilters}
                className="mt-3 flex items-center gap-1 text-xs text-red-400 hover:text-red-300 transition-colors"
              >
                <X className="w-3 h-3" />
                Clear all filters
              </button>
            )}
          </div>
        )}
      </div>

      {/* Results count */}
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-gray-500">
          {loading ? (
            <span className="flex items-center gap-2">
              <Loader2 className="w-3 h-3 animate-spin" /> Loading...
            </span>
          ) : (
            <>
              Showing <span className="text-cyan-400 font-medium">{data?.internships.length || 0}</span> of{' '}
              <span className="text-cyan-400 font-medium">{data?.pagination.total || 0}</span> opportunities
            </>
          )}
        </p>
      </div>

      {/* Grid */}
      {loading && !data ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1,2,3,4,5,6].map(i => (
            <div key={i} className="bg-card rounded-xl p-5 h-48 animate-pulse">
              <div className="h-4 bg-[#1e1e2e] rounded w-3/4 mb-3" />
              <div className="h-3 bg-[#1e1e2e] rounded w-1/2 mb-6" />
              <div className="h-3 bg-[#1e1e2e] rounded w-full mb-2" />
              <div className="h-3 bg-[#1e1e2e] rounded w-2/3" />
            </div>
          ))}
        </div>
      ) : data?.internships.length === 0 ? (
        <div className="text-center py-20">
          <Rocket className="w-16 h-16 text-gray-700 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-400 mb-2">No internships found</h2>
          <p className="text-sm text-gray-600 mb-4">Try adjusting your filters or refresh the data.</p>
          <button onClick={clearFilters} className="text-sm text-cyan-400 hover:text-cyan-300">
            Clear all filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {data?.internships.map((item, i) => (
            <InternshipCard
              key={`${item.id}-${i}`}
              internship={item}
              onStatusChange={handleStatusChange}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {data && data.pagination.total_pages > 1 && (
        <div className="flex items-center justify-center gap-4 mt-8">
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page <= 1}
            className="flex items-center gap-1 px-3 py-2 rounded-lg bg-[#12121a] border border-[#1e1e2e] text-sm text-gray-400 hover:text-gray-200 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
          >
            <ChevronLeft className="w-4 h-4" /> Previous
          </button>
          <span className="text-sm text-gray-500">
            Page <span className="text-cyan-400 font-medium">{page}</span> of {data.pagination.total_pages}
          </span>
          <button
            onClick={() => setPage(p => p + 1)}
            disabled={page >= data.pagination.total_pages}
            className="flex items-center gap-1 px-3 py-2 rounded-lg bg-[#12121a] border border-[#1e1e2e] text-sm text-gray-400 hover:text-gray-200 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
          >
            Next <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Footer */}
      <footer className="mt-16 pt-8 border-t border-[#1e1e2e] text-center">
        <p className="text-xs text-gray-600">
          InternHub — Open source internship board for Indian students
        </p>
      </footer>
    </div>
  );
}
