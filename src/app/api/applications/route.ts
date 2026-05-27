import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET() {
  // Get application counts by status
  const stats = db.prepare(`
    SELECT
      COUNT(CASE WHEN status = 'saved' THEN 1 END) as saved,
      COUNT(CASE WHEN status = 'applied' THEN 1 END) as applied,
      COUNT(CASE WHEN status = 'interview' THEN 1 END) as interviews,
      COUNT(CASE WHEN status = 'offered' THEN 1 END) as offered,
      COUNT(CASE WHEN status = 'rejected' THEN 1 END) as rejected,
      COUNT(CASE WHEN status = 'ignored' THEN 1 END) as ignored,
      COUNT(*) as total
    FROM applications
  `).get() as Record<string, number>;

  // Get recent applications with internship details
  const recent = db.prepare(`
    SELECT a.*, i.title, i.company, i.location, i.source, i.logo
    FROM applications a
    JOIN internships i ON a.internship_id = i.id
    ORDER BY a.updated_at DESC
    LIMIT 20
  `).all();

  return NextResponse.json({ stats, recent });
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { internship_id, status = 'saved', notes = '' } = body;

  if (!internship_id) {
    return NextResponse.json({ error: 'internship_id required' }, { status: 400 });
  }

  const validStatuses = ['saved', 'applied', 'ignored', 'interview', 'offered', 'rejected'];
  if (!validStatuses.includes(status)) {
    return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
  }

  // Check if already exists
  const existing = db.prepare(
    'SELECT id FROM applications WHERE internship_id = ?'
  ).get(internship_id);

  const now = new Date().toISOString();

  if (existing) {
    const result = db.prepare(
      'UPDATE applications SET status = ?, notes = ?, updated_at = ? WHERE internship_id = ? RETURNING *'
    ).get(status, notes, now, internship_id);
    return NextResponse.json({ success: true, application: result });
  }

  const appliedDate = status === 'applied' ? now.split('T')[0] : null;
  const result = db.prepare(
    'INSERT INTO applications (internship_id, status, notes, applied_date, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(internship_id, status, notes, appliedDate, now, now);

  return NextResponse.json({ success: true, application: { id: result.lastInsertRowid, internship_id, status, notes } });
}

export async function PATCH(request: NextRequest) {
  const body = await request.json();
  const { id, status, notes } = body;

  if (!id) {
    return NextResponse.json({ error: 'id required' }, { status: 400 });
  }

  const sets: string[] = [];
  const params: (string)[] = [];

  if (status) {
    sets.push('status = ?');
    params.push(status);
    if (status === 'applied') {
      sets.push('applied_date = ?');
      params.push(new Date().toISOString().split('T')[0]);
    }
  }
  if (notes !== undefined) {
    sets.push('notes = ?');
    params.push(notes);
  }

  sets.push('updated_at = ?');
  params.push(new Date().toISOString());
  params.push(String(id));

  db.prepare(`UPDATE applications SET ${sets.join(', ')} WHERE id = ?`).run(...params);

  return NextResponse.json({ success: true });
}

export async function DELETE(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const id = searchParams.get('id');

  if (!id) {
    return NextResponse.json({ error: 'id required' }, { status: 400 });
  }

  db.prepare('DELETE FROM applications WHERE id = ?').run(id);
  return NextResponse.json({ success: true });
}
