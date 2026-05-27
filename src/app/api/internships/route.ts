import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';

function getDeadlineStatus(deadline: string): 'expired' | 'urgent' | 'upcoming' | 'open' {
  if (!deadline) return 'open';
  const dl = new Date(deadline);
  const now = new Date();
  const diff = (dl.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
  if (diff < 0) return 'expired';
  if (diff <= 7) return 'urgent';
  if (diff <= 30) return 'upcoming';
  return 'open';
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;

  const search = searchParams.get('search') || '';
  const skill = searchParams.get('skill') || '';
  const location = searchParams.get('location') || '';
  const remote = searchParams.get('remote');
  const stipendMin = parseInt(searchParams.get('stipend_min') || '0', 10);
  const stipendMax = parseInt(searchParams.get('stipend_max') || '999999', 10);
  const source = searchParams.get('source') || '';
  const page = parseInt(searchParams.get('page') || '1', 10);
  const limit = Math.min(parseInt(searchParams.get('limit') || '12', 10), 50);
  const offset = (page - 1) * limit;

  const conditions: string[] = [];
  const params: (string | number)[] = [];

  if (search) {
    conditions.push('(title LIKE ? OR company LIKE ? OR description LIKE ?)');
    params.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }
  if (skill) {
    conditions.push('skills LIKE ?');
    params.push(`%${skill}%`);
  }
  if (location) {
    conditions.push('location LIKE ?');
    params.push(`%${location}%`);
  }
  if (remote !== null && remote !== '') {
    const r = remote === 'true' ? 1 : 0;
    conditions.push('remote = ?');
    params.push(r);
  }
  if (stipendMin > 0) {
    conditions.push('stipend_max >= ?');
    params.push(stipendMin);
  }
  if (stipendMax > 0 && stipendMax < 999999) {
    conditions.push('stipend_min <= ?');
    params.push(stipendMax);
  }
  if (source) {
    conditions.push('source = ?');
    params.push(source);
  }

  const showExpired = searchParams.get('expired') === 'true';
  if (!showExpired) {
    conditions.push("(deadline IS NULL OR deadline = ? OR deadline >= ?)");
    params.push('', new Date().toISOString().split('T')[0]);
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  // Build count query manually to avoid spread issues
  let countSql = `SELECT COUNT(*) as total FROM internships ${where}`;
  const countResult = params.length > 0
    ? (db.prepare(countSql).get(...params) as { total: number })
    : (db.prepare(countSql).get() as { total: number });
  const total = countResult.total;

  let dataSql = `SELECT * FROM internships ${where} ORDER BY posted_date DESC LIMIT ? OFFSET ?`;
  const dataParams = [...params, limit, offset];
  const internships = db.prepare(dataSql).all(...dataParams) as Record<string, unknown>[];

  const results = internships.map((item) => ({
    ...item,
    skills: JSON.parse((item.skills as string) || '[]'),
    deadline_status: getDeadlineStatus(item.deadline as string),
    remote: item.remote !== 0 && item.remote !== '0',
  }));

  // Get filter options
  const allSkills = db.prepare("SELECT DISTINCT skills FROM internships WHERE skills != ?").all('[]') as { skills: string }[];
  const skillsSet = new Set<string>();
  allSkills.forEach((row) => {
    try {
      JSON.parse(row.skills).forEach((s: string) => skillsSet.add(s));
    } catch { /* skip */ }
  });

  const allLocations = db.prepare(
    'SELECT DISTINCT location FROM internships ORDER BY location'
  ).all() as { location: string }[];

  const allSources = db.prepare(
    'SELECT DISTINCT source FROM internships ORDER BY source'
  ).all() as { source: string }[];

  return NextResponse.json({
    internships: results,
    pagination: { total, page, limit, total_pages: Math.ceil(total / limit) },
    filters: {
      skills: Array.from(skillsSet).sort(),
      locations: allLocations.map((l) => l.location),
      sources: allSources.map((s) => s.source),
    },
  });
}
