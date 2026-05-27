'use client';

import { Briefcase, MapPin, IndianRupee, Clock, ExternalLink, BookmarkPlus, CheckCircle2, XCircle } from 'lucide-react';
import type { Internship } from '@/types';

interface Props {
  internship: Internship;
  onStatusChange?: (id: string | number, status: string) => void;
}

export default function InternshipCard({ internship, onStatusChange }: Props) {
  const deadlineColors: Record<string, string> = {
    expired: 'text-red-400 bg-red-500/10 border-red-500/20',
    urgent: 'text-pink-400 bg-pink-500/10 border-pink-500/20',
    upcoming: 'text-orange-400 bg-orange-500/10 border-orange-500/20',
    open: 'text-green-400 bg-green-500/10 border-green-500/20',
  };

  const deadlineLabels: Record<string, (d: string) => string> = {
    expired: () => 'Expired',
    urgent: (d) => `Urgent: ${daysLeft(d)}d left`,
    upcoming: (d) => `${daysLeft(d)}d left`,
    open: () => 'Open',
  };

  function daysLeft(deadline: string): number {
    const diff = new Date(deadline).getTime() - new Date().getTime();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  }

  const ds = (internship.deadline_status || 'open') as 'expired' | 'urgent' | 'upcoming' | 'open';

  return (
    <div className="bg-card rounded-xl p-5 card-hover fade-in">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-start gap-3 flex-1 min-w-0">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-500/20 to-purple-500/20 border border-cyan-500/10 flex items-center justify-center text-sm font-bold text-cyan-400 shrink-0">
            {internship.company.charAt(0)}
          </div>
          <div className="min-w-0">
            <h3 className="font-semibold text-gray-100 truncate text-sm leading-tight">
              {internship.title}
            </h3>
            <p className="text-xs text-gray-400 mt-0.5">{internship.company}</p>
          </div>
        </div>

        <span className={`text-[10px] px-2 py-0.5 rounded-full border shrink-0 ${
          internship.source === 'internshala' ? 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20' :
          internship.source === 'naukri' ? 'text-purple-400 bg-purple-500/10 border-purple-500/20' :
          'text-green-400 bg-green-500/10 border-green-500/20'
        }`}>
          {internship.source}
        </span>
      </div>

      <div className="flex flex-wrap gap-2 mb-3 text-xs text-gray-400">
        <span className="flex items-center gap-1">
          <MapPin className="w-3 h-3" />
          {internship.location}
        </span>
        {internship.stipend_min > 0 && (
          <span className="flex items-center gap-1 neon-cyan">
            <IndianRupee className="w-3 h-3" />
            {internship.stipend_text || `INR ${internship.stipend_min.toLocaleString('en-IN')} - ${internship.stipend_max.toLocaleString('en-IN')}/mo`}
          </span>
        )}
        <span className="flex items-center gap-1">
          <Briefcase className="w-3 h-3" />
          {internship.duration || 'Not specified'}
        </span>
      </div>

      {internship.skills && internship.skills.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-3">
          {internship.skills.slice(0, 5).map((skill: string, i: number) => (
            <span key={i} className="text-[10px] px-2 py-0.5 rounded-md bg-purple-500/10 text-purple-300 border border-purple-500/15">
              {skill}
            </span>
          ))}
        </div>
      )}

      {internship.description && (
        <p className="text-xs text-gray-500 mb-3 line-clamp-2">{internship.description}</p>
      )}

      <div className="flex items-center justify-between pt-3 border-t border-[#1e1e2e]">
        <div className="flex items-center gap-3">
          {internship.deadline && (
            <span className={`text-[10px] px-2 py-0.5 rounded-full border ${deadlineColors[ds]}`}>
              <Clock className="w-2.5 h-2.5 inline mr-1" />
              {deadlineLabels[ds](internship.deadline)}
            </span>
          )}
          {internship.remote && (
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-green-500/10 neon-green border border-green-500/20">
              Remote
            </span>
          )}
        </div>

        <div className="flex items-center gap-1">
          {onStatusChange && (
            <>
              <button
                onClick={() => onStatusChange(internship.id, 'saved')}
                className="p-1.5 rounded-md hover:bg-cyan-500/10 text-gray-500 hover:text-cyan-400 transition-all"
                title="Save"
              >
                <BookmarkPlus className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => onStatusChange(internship.id, 'applied')}
                className="p-1.5 rounded-md hover:bg-green-500/10 text-gray-500 hover:text-green-400 transition-all"
                title="Mark Applied"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => onStatusChange(internship.id, 'ignored')}
                className="p-1.5 rounded-md hover:bg-red-500/10 text-gray-500 hover:text-red-400 transition-all"
                title="Ignore"
              >
                <XCircle className="w-3.5 h-3.5" />
              </button>
            </>
          )}
          <a
            href={internship.source_url}
            target="_blank"
            rel="noopener noreferrer"
            className="p-1.5 rounded-md hover:bg-purple-500/10 text-gray-500 hover:text-purple-400 transition-all"
            title="View Details"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
