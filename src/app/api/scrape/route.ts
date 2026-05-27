import { NextRequest, NextResponse } from 'next/server';
import { scrapeInternshala, scrapeNaukri, seedDatabase, saveInternships } from '@/lib/scraper';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const source = body.source || 'all';

    const results: { source: string; scraped: number; saved: number }[] = [];

    if (source === 'all' || source === 'internshala') {
      const scraped = await scrapeInternshala();
      const saved = saveInternships(scraped);
      results.push({ source: 'internshala', scraped: scraped.length, saved });
    }

    if (source === 'all' || source === 'naukri') {
      const scraped = await scrapeNaukri();
      const saved = saveInternships(scraped);
      results.push({ source: 'naukri', scraped: scraped.length, saved });
    }

    if (source === 'all' || source === 'seed') {
      const seeded = seedDatabase();
      results.push({ source: 'seed', scraped: seeded, saved: seeded });
    }

    // Always ensure data exists
    const total = results.reduce((sum, r) => sum + r.saved, 0);
    if (total === 0) {
      const seeded = seedDatabase();
      results.push({ source: 'seed_fallback', scraped: seeded, saved: seeded });
    }

    return NextResponse.json({
      success: true,
      results,
      timestamp: new Date().toISOString(),
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({
    message: 'Scrape endpoint — POST to trigger scraping',
    usage: 'POST /api/scrape with body: { "source": "all" | "internshala" | "naukri" | "seed" }',
  });
}
