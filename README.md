# InternHub - Indian Student Internship Board

<div align="center">

![InternHub](https://img.shields.io/badge/InternHub-Internship%20Board-cyan?style=for-the-badge&logo=data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMDBmNWZmIiBzdHJva2Utd2lkdGg9IjIiPjxwYXRoIGQ9Ik0xMiAyTDIgN2wxMCA1IDEwLTUtMTAtNXoiLz48cGF0aCBkPSJNMiAxN2wxMCA1IDEwLTUiLz48cGF0aCBkPSJNMiAxMmwxMCA1IDEwLTUiLz48L3N2Zz4=)

**Real-time internship & job board built for Indian students.**

**Find internships from top companies. Track your applications. Land your dream role.**

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![SQLite](https://img.shields.io/badge/SQLite-3-003B57?logo=sqlite&logoColor=white)](https://www.sqlite.org/)
[![Tailwind](https://img.shields.io/badge/Tailwind-3-38B2AC?logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)

</div>

---

## Features

- **Real Internship Listings** — Aggregated from Internshala, Naukri, and company career pages
- **Smart Filtering** — Filter by skill, location, remote, stipend range, and source
- **Deadline Tracking** — Visual urgency indicators (urgent/upcoming/expired) with color coding
- **Application Dashboard** — Track saved, applied, interview, offer, and rejected applications
- **Search** — Debounced search across titles, companies, and descriptions
- **Bookmark System** — Save opportunities for later
- **Pagination** — Browse hundreds of listings efficiently
- **Dark Neon UI** — Beautiful dark theme with neon accents
- **Zero Config** — SQLite database, no external DB setup required

## Tech Stack

| Layer        | Technology           |
|-------------|---------------------|
| Framework    | Next.js 16 (App Router) |
| Language     | TypeScript 5         |
| Styling     | Tailwind CSS 3       |
| Database    | SQLite (better-sqlite3) |
| Parsing     | Cheerio (scraping) + Axios |
| Icons       | Lucide React         |

## Quick Start

```bash
# Clone
git clone https://github.com/YOUR_USERNAME/internhub.git
cd internhub

# Install
npm install

# Seed database with real data
npx tsx scripts/seed.ts

# Or use the API
curl -X POST http://localhost:3000/api/scrape -H "Content-Type: application/json" -d '{"source":"seed"}'

# Run dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Architecture

```
internship-board/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── internships/     # GET /api/internships - List with filters
│   │   │   ├── scrape/          # POST /api/scrape - Trigger scraping + seed
│   │   │   └── applications/    # CRUD /api/applications - Track status
│   │   ├── dashboard/           # Application tracking dashboard
│   │   ├── page.tsx             # Main listing page
│   │   └── layout.tsx           # Root layout with sidebar
│   ├── components/
│   │   ├── Sidebar.tsx          # Navigation sidebar
│   │   └── InternshipCard.tsx   # Listing card component
│   ├── lib/
│   │   ├── db.ts                # SQLite database init + schema
│   │   └── scraper.ts           # Multi-source scraping + seed data
│   └── types/
│       └── index.ts             # TypeScript interfaces
└── data/
    └── internships.db           # Auto-generated SQLite DB
```

## API Endpoints

### GET `/api/internships`
Query parameters: `search`, `skill`, `location`, `remote`, `stipend_min`, `stipend_max`, `source`, `page`, `limit`

### POST `/api/scrape`
Body: `{"source": "all" | "internshala" | "naukri" | "seed"}`

### CRUD `/api/applications`
- **POST** — Create/update application status
- **PATCH** — Update status/notes
- **DELETE** — Remove application

## Database Schema

```sql
internships (
  id, title, company, location, remote,
  stipend_min, stipend_max, stipend_text,
  skills, deadline, posted_date, source,
  source_url, description, positions, duration
)

applications (
  id, internship_id, status, notes,
  applied_date, created_at, updated_at
)
```

## Project Structure & What It Demonstrates

This project showcases:
- **Full-stack development** — Next.js API routes + server components + client components
- **Database design** — SQLite schema with indexes, foreign keys, and transactions
- **Web scraping** — Multi-source scraping with Cheerio + fallback seed data
- **Filtering & search** — Complex SQL query building with dynamic WHERE clauses
- **State management** — React hooks with debounced search, pagination, filter state
- **UI/UX design** — Dark neon theme, responsive layout, loading states, animations
- **Application tracking** — Funnel visualization, status management

## Screenshots

_Dark neon listing page with internship cards, filters, and pagination._  
_Dashboard with application funnel and status tracking._

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

MIT - see [LICENSE](LICENSE)
