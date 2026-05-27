'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BriefcaseIcon,
  LayoutDashboard,
  BookmarkIcon,
  FilterIcon,
  Settings2Icon,
  RocketIcon,
} from 'lucide-react';

const navItems = [
  { href: '/', label: 'All Listings', icon: BriefcaseIcon },
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/dashboard?tab=saved', label: 'Saved', icon: BookmarkIcon },
  { href: '/dashboard?tab=applied', label: 'Applications', icon: FilterIcon },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-[#08080d] border-r border-[#1e1e2e] flex flex-col z-50">
      {/* Logo */}
      <div className="p-6 border-b border-[#1e1e2e]">
        <Link href="/" className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center glow-border-cyan">
            <RocketIcon className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white glow-cyan">InternHub</h1>
            <p className="text-xs text-gray-500">for Indian Students</p>
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        <p className="text-xs uppercase tracking-wider text-gray-600 px-3 mb-3">Navigation</p>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href ||
            (item.href === '/' && pathname === '/') ||
            (item.href.startsWith('/dashboard') && item.label !== 'Saved' && item.label !== 'Applications' && pathname === '/dashboard');

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${
                isActive
                  ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-white/5'
              }`}
            >
              <Icon className="w-4 h-4" />
              {item.label}
            </Link>
          );
        })}

        <div className="pt-4">
          <p className="text-xs uppercase tracking-wider text-gray-600 px-3 mb-3">Quick Filters</p>
          <FilterChip label="Remote Only" query="remote=true" />
          <FilterChip label="High Stipend (30K+)" query="stipend_min=30000" />
          <FilterChip label="Urgent (7 days)" query="expired=false" />
          <FilterChip label="Tech Roles" query="skill=React" />
        </div>
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-[#1e1e2e]">
        <div className="flex items-center gap-2 text-xs text-gray-600">
          <Settings2Icon className="w-3 h-3" />
          <span>Data refreshes daily</span>
        </div>
        <p className="text-xs text-gray-700 mt-1">
          InternHub v1.0
        </p>
      </div>
    </aside>
  );
}

function FilterChip({ label, query }: { label: string; query: string }) {
  return (
    <Link
      href={`/?${query}`}
      className="block px-3 py-1.5 mb-1 text-xs text-gray-500 hover:text-cyan-400 hover:bg-cyan-500/5 rounded transition-all truncate"
    >
      {label}
    </Link>
  );
}
