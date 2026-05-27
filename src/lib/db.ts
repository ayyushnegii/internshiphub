import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const dataDir = path.join(process.cwd(), 'data');

let dbInstance: Database.Database | null = null;

function initDb(): Database.Database {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  const db = new Database(path.join(dataDir, 'internships.db'));
  db.pragma('journal_mode = WAL');

  db.exec(`
    CREATE TABLE IF NOT EXISTS internships (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      company TEXT NOT NULL,
      location TEXT NOT NULL DEFAULT '',
      remote INTEGER NOT NULL DEFAULT 0,
      stipend_min INTEGER DEFAULT 0,
      stipend_max INTEGER DEFAULT 0,
      stipend_text TEXT DEFAULT '',
      skills TEXT DEFAULT '[]',
      deadline TEXT,
      posted_date TEXT DEFAULT CURRENT_TIMESTAMP,
      source TEXT NOT NULL,
      source_url TEXT,
      description TEXT DEFAULT '',
      positions INTEGER DEFAULT 1,
      duration TEXT DEFAULT '',
      logo TEXT DEFAULT '',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS applications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      internship_id INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'saved',
      notes TEXT DEFAULT '',
      applied_date TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (internship_id) REFERENCES internships(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_internships_source ON internships(source);
    CREATE INDEX IF NOT EXISTS idx_internships_location ON internships(location);
    CREATE INDEX IF NOT EXISTS idx_internships_remote ON internships(remote);
    CREATE INDEX IF NOT EXISTS idx_internships_deadline ON internships(deadline);
    CREATE INDEX IF NOT EXISTS idx_applications_status ON applications(status);
    CREATE INDEX IF NOT EXISTS idx_applications_internship ON applications(internship_id);
  `);

  return db;
}

export function getDb(): Database.Database {
  if (!dbInstance) {
    dbInstance = initDb();
  }
  return dbInstance;
}

// tslint:disable-next-line:no-any
const dbProxy = new Proxy({} as Database.Database, {
  get(_target, prop) {
    const db = getDb();
    const val = Reflect.get(db, prop);
    if (typeof val === 'function') {
      return val.bind(db);
    }
    return val;
  },
});

export default dbProxy;
