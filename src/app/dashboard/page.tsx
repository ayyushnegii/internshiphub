'use client';

import { useState, useEffect } from 'react';
import {
  BookmarkIcon, CheckCircle2, XCircle, Eye, AwardIcon,
  ClockIcon, TrendingUpIcon, BriefcaseIcon, Search, Loader2
} from 'lucide-react';

export default function DashboardPage() {
  const [stats, setStats] = useState<Record<string, number>>({});
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/applications');
      const data = await res.json();
      setStats(data.stats || {});
      setApplications(data.recent || []);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  };

  const statusIcons: Record<string, typeof BookmarkIcon> = {
    saved: BookmarkIcon,
    applied: CheckCircle2,
    interview: Eye,
    offered: AwardIcon,
    rejected: XCircle,
    ignored: XCircle,
  };

  const statusColors: Record<string, string> = {
    saved: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20',
    applied: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
    interview: 'text-purple-400 bg-purple-500/10 border-purple-500/20',
    offered: 'text-green-400 bg-green-500/10 border-green-500/20',
    rejected: 'text-red-400 bg-red-500/10 border-red-500/20',
    ignored: 'text-gray-400 bg-gray-500/10 border-gray-500/20',
  };

  const filteredApps = activeTab === 'all'
    ? applications
    : applications.filter(a => a.status === activeTab);

  const statCards = [
    { label: 'Saved', key: 'saved', icon: BookmarkIcon, color: 'neon-cyan' },
    { label: 'Applied', key: 'applied', icon: CheckCircle2, color: 'text-blue-400' },
    { label: 'Interviews', key: 'interview', icon: Eye, color: 'neon-purple' },
    { label: 'Offers', key: 'offered', icon: AwardIcon, color: 'neon-green' },
  ];

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">
          <span className="neon-purple glow-purple">Dashboard</span>
          <span className="text-gray-500 ml-2 text-lg font-normal"> Your Application Tracker</span>
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Track your internship applications and stay organized.
        </p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-cyan-400" />
        </div>
      ) : stats.total === 0 ? (
        <div className="text-center py-20">
          <BriefcaseIcon className="w-16 h-16 text-gray-700 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-400 mb-2">No applications yet</h2>
          <p className="text-sm text-gray-600 mb-4">
            Go to the main listings and save or mark internships as applied.
          </p>
          <a href="/" className="text-sm text-cyan-400 hover:text-cyan-300">
            Browse internships &rarr;
          </a>
        </div>
      ) : (
        <>
          {/* Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {statCards.map(card => {
              const Icon = card.icon;
              const value = stats[card.key] || 0;
              return (
                <div key={card.key} className="bg-card rounded-xl p-5 card-hover">
                  <div className="flex items-center justify-between mb-3">
                    <Icon className={`w-5 h-5 ${card.color}`} />
                    <span className="text-2xl font-bold text-white">{value}</span>
                  </div>
                  <p className="text-xs text-gray-500">{card.label}</p>
                </div>
              );
            })}
          </div>

          {/* Funnel Visualization */}
          <div className="bg-card rounded-xl p-6 mb-8">
            <h3 className="text-sm font-semibold text-gray-300 mb-4 flex items-center gap-2">
              <TrendingUpIcon className="w-4 h-4 neon-cyan" />
              Application Funnel
            </h3>
            <div className="space-y-2">
              {[
                { label: 'Saved', count: stats.saved || 0, max: stats.saved || 1, color: 'bg-cyan-500' },
                { label: 'Applied', count: stats.applied || 0, max: stats.saved || 1, color: 'bg-blue-500' },
                { label: 'Interview', count: stats.interview || 0, max: stats.saved || 1, color: 'bg-purple-500' },
                { label: 'Offers', count: stats.offered || 0, max: stats.saved || 1, color: 'bg-green-500' },
              ].map(step => (
                <div key={step.label} className="flex items-center gap-3">
                  <span className="text-xs text-gray-500 w-20 shrink-0">{step.label}</span>
                  <div className="flex-1 h-3 bg-[#0a0a0f] rounded-full overflow-hidden">
                    <div
                      className={`h-full ${step.color} rounded-full transition-all duration-500`}
                      style={{ width: `${Math.max((step.count / step.max) * 100, 2)}%` }}
                    />
                  </div>
                  <span className="text-xs text-gray-400 w-8 text-right">{step.count}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="flex items-center gap-2 mb-4 overflow-x-auto">
            {['all', 'saved', 'applied', 'interview', 'offered', 'rejected'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all whitespace-nowrap ${
                  activeTab === tab
                    ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20'
                    : 'text-gray-500 hover:text-gray-300 hover:bg-white/5'
                }`}
              >
                {tab} {tab !== 'all' && `(${(stats[tab] || 0)})`}
              </button>
            ))}
          </div>

          {/* Application List */}
          <div className="space-y-2">
            {filteredApps.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-sm text-gray-500">No applications in this category.</p>
              </div>
            ) : (
              filteredApps.map(app => {
                const StatusIcon = statusIcons[app.status] || BookmarkIcon;
                return (
                  <div key={app.id} className="bg-card rounded-xl p-4 flex items-center gap-4 card-hover">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${statusColors[app.status]}`}>
                      <StatusIcon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-medium text-gray-200 truncate">{app.title}</h4>
                      <p className="text-xs text-gray-500">{app.company} &middot; {app.location}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <span className={`text-[10px] px-2 py-0.5 rounded-full border capitalize ${statusColors[app.status]}`}>
                        {app.status}
                      </span>
                      <p className="text-[10px] text-gray-600 mt-1">
                        {app.applied_date || app.updated_at?.split('T')[0]}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </>
      )}
    </div>
  );
}
