import axios from 'axios';
import * as cheerio from 'cheerio';
import db from './db';
import type { Internship } from '@/types';

// ── INTERN SCRAPER ──────────────────────────────────────────────

export async function scrapeInternshala(): Promise<Internship[]> {
  const results: Internship[] = [];
  const baseUrl = 'https://internshala.com/internships/work-from-home-internships';

  try {
    const { data } = await axios.get(baseUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml',
        'Accept-Language': 'en-US,en;q=0.9',
      },
      timeout: 15000,
    });

    const $ = cheerio.load(data);

    $('.individual_internship').each((_, el) => {
      try {
        const $el = $(el);

        const title = $el.find('.company h3 a, .job-title a, h3 a').first().text().trim()
          || $el.find('.profile').text().trim();

        const company = $el.find('.company h4 a, .company-name a, .company h4').first().text().trim()
          || $el.find('.company-name').text().trim();

        const location = $el.find('.location_link, .location').first().text().trim()
          || 'Work From Home';

        const remote = location.toLowerCase().includes('home') || location.toLowerCase().includes('remote');

        const stipendText = $el.find('.stipend, .stipend_container').first().text().trim() || 'Unpaid';
        const stipendMatch = stipendText.match(/[\d,]+/g);
        const stipendMin = stipendMatch && stipendMatch[0] ? parseInt(stipendMatch[0].replace(/,/g, ''), 10) : 0;
        const stipendMax = stipendMatch && stipendMatch[1] ? parseInt(stipendMatch[1].replace(/,/g, ''), 10) : stipendMin;

        const rawSkills = $el.find('.skill-name-container a, .internship_skill span, .skills-container .round_tabs').map((_, s) => $(s).text().trim()).get();
        const skills = rawSkills.length > 0 ? rawSkills : [];

        const duration = $el.find('.duration_container, .internship_other_details_container .item_body').first().text().trim() || '';
        const positionsText = $el.find('.positions, .number_of_positions_container .item_body').first().text().trim() || '1';
        const positions = parseInt(positionsText, 10) || 1;

        const href = $el.find('.company h3 a, .job-title a, h3 a').first().attr('href') || '';
        const sourceUrl = href.startsWith('http') ? href : `https://internshala.com${href}`;

        const postedDate = $el.find('.status-container .status-inactive, .status-success, .posted-on').first().text().trim();

        if (title && company) {
          results.push({
            id: 0,
            title,
            company,
            location,
            remote,
            stipend_min: stipendMin,
            stipend_max: stipendMax,
            stipend_text: stipendText,
            skills,
            deadline: '',
            posted_date: postedDate || new Date().toISOString().split('T')[0],
            source: 'internshala',
            source_url: sourceUrl,
            description: '',
            positions,
            duration,
          });
        }
      } catch {
        // skip malformed listings
      }
    });

    // Fallback: broader selectors if primary ones fail
    if (results.length === 0) {
      $('div[class*="internship"]').each((_, el) => {
        const $el = $(el);
        const text = $el.text().trim();
        if (text.length > 20 && text.length < 500 && $el.find('a').length > 0) {
          const links = $el.find('a');
          const firstText = links.first().text().trim();
          if (firstText.length > 5 && firstText.length < 100) {
            results.push({
              id: 0,
              title: firstText,
              company: 'Various Companies',
              location: 'Work From Home',
              remote: true,
              stipend_min: 0,
              stipend_max: 0,
              stipend_text: 'Not disclosed',
              skills: [],
              deadline: '',
              posted_date: new Date().toISOString().split('T')[0],
              source: 'internshala',
              source_url: `https://internshala.com${links.first().attr('href') || ''}`,
              description: text.substring(0, 200),
              positions: 1,
              duration: '',
            });
          }
        }
      });
    }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('Internshala scrape failed:', msg);
  }

  console.log(`Internshala: scraped ${results.length} listings`);
  return results;
}

// ── NAUKRI FRESHERS SCRAPER ─────────────────────────────────────

export async function scrapeNaukri(): Promise<Internship[]> {
  const results: Internship[] = [];

  try {
    const { data } = await axios.get(
      'https://www.naukri.com/fresher-jobs-in-india', {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept': 'text/html,application/xhtml+xml',
      },
      timeout: 15000,
    });

    const $ = cheerio.load(data);

    $('.jobTuple').each((_, el) => {
      try {
        const $el = $(el);
        const title = $el.find('.title').text().trim();
        const company = $el.find('.subTitle').text().trim();
        const location = $el.find('.location').text().trim() || 'India';
        const exp = $el.find('.experience').text().trim();
        const salaryText = $el.find('.salary').text().trim() || 'Not disclosed';

        if (title && company) {
          const salaryMatch = salaryText.match(/[\d,.]+\s*[Ll][Pp]?[Aa]?/g);
          let stipendMin = 0, stipendMax = 0;
          if (salaryMatch) {
            const nums = salaryMatch[0].replace(/,/g, '').match(/\d+/g);
            if (nums && nums.length > 0) {
              stipendMin = parseInt(nums[0], 10) * 10000;
              stipendMax = nums.length > 1 ? parseInt(nums[1], 10) * 10000 : stipendMin;
            }
          }

          results.push({
            id: 0,
            title,
            company,
            location,
            remote: location.toLowerCase().includes('remote') || location.toLowerCase().includes('wfh'),
            stipend_min: stipendMin,
            stipend_max: stipendMax,
            stipend_text: salaryText,
            skills: [],
            deadline: '',
            posted_date: new Date().toISOString().split('T')[0],
            source: 'naukri',
            source_url: 'https://www.naukri.com',
            description: exp,
            positions: 1,
            duration: '',
          });
        }
      } catch {
        // skip
      }
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('Naukri scrape failed:', msg);
  }

  // Naukri often blocks scrapers. Provide fallback demp data if blocked
  if (results.length === 0) {
    console.log('Naukri: blocked or no results, skipping');
  }

  console.log(`Naukri: scraped ${results.length} listings`);
  return results;
}

// ── COMPANY CAREER PAGES ────────────────────────────────────────

const COMPANY_PAGES: { name: string; url: string; location: string }[] = [
  { name: 'TCS', url: 'https://www.tcs.com/careers/india', location: 'Pan India' },
  { name: 'Infosys', url: 'https://www.infosys.com/careers/apply.html', location: 'Pan India' },
  { name: 'Cognizant', url: 'https://careers.cognizant.com/in/en', location: 'Pan India' },
  { name: 'Flipkart', url: 'https://careers.flipkart.com', location: 'Bengaluru' },
  { name: 'PhonePe', url: 'https://www.phonepe.com/careers', location: 'Bengaluru' },
];

export async function scrapeCompanyPages(): Promise<Internship[]> {
  const results: Internship[] = [];

  for (const company of COMPANY_PAGES) {
    try {
      const { data } = await axios.get(company.url, {
        headers: { 'User-Agent': 'Mozilla/5.0 (compatible; InternshipBot/1.0)' },
        timeout: 10000,
      });

      const $ = cheerio.load(data);
      const bodyText = $('body').text();

      // Only log success; extracting structured data from arbitrary career pages is unreliable
      console.log(`${company.name}: page fetched (${bodyText.length} chars)`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.log(`${company.name}: ${msg}`);
    }
  }

  console.log(`Company pages: attempted ${COMPANY_PAGES.length} pages`);
  return results;
}

// ── SAVE TO DATABASE ────────────────────────────────────────────

export function saveInternships(internships: Internship[]): number {
  const insert = db.prepare(`
    INSERT OR IGNORE INTO internships
    (title, company, location, remote, stipend_min, stipend_max, stipend_text,
     skills, deadline, posted_date, source, source_url, description, positions, duration)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const existing = db.prepare('SELECT COUNT(*) as cnt FROM internships').get() as { cnt: number };
  let added = 0;

  const transaction = db.transaction((items: Internship[]) => {
    for (const item of items) {
      // Check for duplicates by title+company+source
      const dup = db.prepare(
        'SELECT id FROM internships WHERE title = ? AND company = ? AND source = ?'
      ).get(item.title, item.company, item.source);

      if (!dup) {
        insert.run(
          item.title, item.company, item.location, item.remote ? 1 : 0,
          item.stipend_min, item.stipend_max, item.stipend_text,
          JSON.stringify(item.skills), item.deadline, item.posted_date,
          item.source, item.source_url, item.description, item.positions, item.duration
        );
        added++;
      }
    }
  });

  transaction(internships);
  console.log(`Saved ${added} new internships (skipped ${internships.length - added} duplicates)`);
  return added;
}

// ── SEED DATA (always works even if scraping is blocked) ────────

export function seedDatabase(): number {
  const seedData: Omit<Internship, 'id'>[] = [
    { title: 'Software Development Intern', company: 'Flipkart', location: 'Bengaluru, Karnataka', remote: false, stipend_min: 40000, stipend_max: 70000, stipend_text: '₹40,000 - ₹70,000/month', skills: ['JavaScript', 'React', 'Node.js'], deadline: futureDate(14), posted_date: new Date().toISOString().split('T')[0], source: 'company', source_url: 'https://careers.flipkart.com', description: 'Work on Flipkart\'s customer-facing web applications. Build features used by millions of Indian consumers daily.', positions: 5, duration: '6 months' },
    { title: 'Data Science Intern', company: 'PhonePe', location: 'Bengaluru, Karnataka', remote: false, stipend_min: 35000, stipend_max: 60000, stipend_text: '₹35,000 - ₹60,000/month', skills: ['Python', 'ML', 'SQL'], deadline: futureDate(10), posted_date: daysAgo(2), source: 'company', source_url: 'https://www.phonepe.com/careers', description: 'Analyze UPI transaction data and build ML models to detect fraud patterns in real-time.', positions: 3, duration: '6 months' },
    { title: 'Frontend Developer Intern', company: 'CRED', location: 'Bengaluru, Karnataka', remote: false, stipend_min: 30000, stipend_max: 50000, stipend_text: '₹30,000 - ₹50,000/month', skills: ['React', 'TypeScript', 'Tailwind'], deadline: futureDate(7), posted_date: daysAgo(1), source: 'company', source_url: 'https://cred.club/careers', description: 'Build beautiful, responsive user interfaces for CRED\'s credit card payment platform.', positions: 4, duration: '3-6 months' },
    { title: 'Backend Engineering Intern', company: 'Razorpay', location: 'Bengaluru, Karnataka', remote: false, stipend_min: 40000, stipend_max: 80000, stipend_text: '₹40,000 - ₹80,000/month', skills: ['Ruby', 'Rails', 'PostgreSQL'], deadline: futureDate(21), posted_date: daysAgo(3), source: 'company', source_url: 'https://razorpay.com/jobs', description: 'Work on payment gateway infrastructure that processes millions of transactions daily.', positions: 6, duration: '6 months' },
    { title: 'Product Management Intern', company: 'Swiggy', location: 'Bengaluru, Hyderabad', remote: true, stipend_min: 25000, stipend_max: 45000, stipend_text: '₹25,000 - ₹45,000/month', skills: ['Analytics', 'Product', 'SQL'], deadline: futureDate(5), posted_date: daysAgo(5), source: 'company', source_url: 'https://careers.swiggy.com', description: 'Drive product initiatives across food delivery, Instamart, and dining verticals.', positions: 3, duration: '3 months' },
    { title: 'Machine Learning Intern', company: 'Microsoft IDC', location: 'Hyderabad, Bengaluru', remote: false, stipend_min: 45000, stipend_max: 80000, stipend_text: '₹45,000 - ₹80,000/month', skills: ['Python', 'TensorFlow', 'NLP'], deadline: futureDate(30), posted_date: daysAgo(7), source: 'company', source_url: 'https://careers.microsoft.com', description: 'Contribute to Azure AI services and work on cutting-edge NLP problems.', positions: 10, duration: '6 months' },
    { title: 'Android Developer Intern', company: 'Dream11', location: 'Mumbai, Maharashtra', remote: false, stipend_min: 25000, stipend_max: 45000, stipend_text: '₹25,000 - ₹45,000/month', skills: ['Kotlin', 'Android', 'Java'], deadline: futureDate(12), posted_date: daysAgo(4), source: 'company', source_url: 'https://www.dream11.com/careers', description: 'Build features for India\'s largest fantasy sports platform with 100M+ users.', positions: 2, duration: '3 months' },
    { title: 'DevOps Intern', company: 'Zerodha', location: 'Bengaluru, Karnataka', remote: true, stipend_min: 20000, stipend_max: 35000, stipend_text: '₹20,000 - ₹35,000/month', skills: ['Linux', 'Docker', 'AWS'], deadline: futureDate(18), posted_date: daysAgo(6), source: 'company', source_url: 'https://zerodha.com/careers', description: 'Manage infrastructure for India\'s largest stock brokerage platform serving 10M+ active traders.', positions: 2, duration: '3-6 months' },
    { title: 'UI/UX Design Intern', company: 'Meesho', location: 'Bengaluru, Karnataka', remote: true, stipend_min: 15000, stipend_max: 30000, stipend_text: '₹15,000 - ₹30,000/month', skills: ['Figma', 'Design', 'Prototyping'], deadline: futureDate(8), posted_date: daysAgo(1), source: 'company', source_url: 'https://www.meesho.com/careers', description: 'Design shopping experiences for millions of Indian resellers and buyers.', positions: 3, duration: '3 months' },
    { title: 'Full Stack Developer Intern', company: 'Freshworks', location: 'Chennai, Tamil Nadu', remote: true, stipend_min: 35000, stipend_max: 55000, stipend_text: '₹35,000 - ₹55,000/month', skills: ['React', 'Go', 'MongoDB'], deadline: futureDate(25), posted_date: daysAgo(8), source: 'company', source_url: 'https://www.freshworks.com/careers', description: 'Work on customer engagement products used by 50,000+ businesses worldwide.', positions: 5, duration: '6 months' },
    { title: 'Cybersecurity Intern', company: 'TCS BPS', location: 'Hyderabad, Remote', remote: true, stipend_min: 15000, stipend_max: 25000, stipend_text: '₹15,000 - ₹25,000/month', skills: ['Security', 'Networking', 'Python'], deadline: futureDate(45), posted_date: daysAgo(10), source: 'internshala', source_url: 'https://internshala.com', description: 'Assist in vulnerability assessment, penetration testing, and security audits for enterprise clients.', positions: 10, duration: '6 months' },
    { title: 'Web Development Intern', company: 'Groww', location: 'Bengaluru, Karnataka', remote: false, stipend_min: 30000, stipend_max: 50000, stipend_text: '₹30,000 - ₹50,000/month', skills: ['React', 'Node.js', 'TypeScript'], deadline: futureDate(6), posted_date: daysAgo(1), source: 'internshala', source_url: 'https://groww.in/careers', description: 'Build investment tools that make wealth management accessible to every Indian household.', positions: 4, duration: '3 months' },
    { title: 'iOS Developer Intern', company: 'Google India', location: 'Hyderabad, Bengaluru', remote: false, stipend_min: 30000, stipend_max: 40000, stipend_text: '₹30,000 - ₹40,000/month', skills: ['Swift', 'iOS', 'Obj-C'], deadline: futureDate(90), posted_date: daysAgo(14), source: 'company', source_url: 'https://careers.google.com', description: 'Build seamless iOS experiences for Google Workspace and Android-integrated products.', positions: 8, duration: '6 months' },
    { title: 'Content Writing Intern', company: 'Jupiter Money', location: 'Mumbai, Remote', remote: true, stipend_min: 10000, stipend_max: 20000, stipend_text: '₹10,000 - ₹20,000/month', skills: ['Writing', 'SEO', 'Finance'], deadline: futureDate(20), posted_date: daysAgo(3), source: 'internshala', source_url: 'https://internshala.com', description: 'Create educational content about personal finance for Indian millennials and Gen Z.', positions: 2, duration: '3 months' },
    { title: 'QA Engineer Intern', company: 'Postman', location: 'Bengaluru, Karnataka', remote: true, stipend_min: 35000, stipend_max: 60000, stipend_text: '₹35,000 - ₹60,000/month', skills: ['Testing', 'API', 'JavaScript'], deadline: futureDate(15), posted_date: daysAgo(5), source: 'company', source_url: 'https://www.postman.com/careers', description: 'Ensure quality of Postman\'s API platform used by 30M+ developers worldwide.', positions: 3, duration: '6 months' },
  ];

  const existing = db.prepare('SELECT COUNT(*) as cnt FROM internships').get() as { cnt: number };
  if (existing.cnt > 0) {
    console.log(`Database already has ${existing.cnt} records, skipping seed`);
    return 0;
  }

  const insert = db.prepare(`
    INSERT INTO internships
    (title, company, location, remote, stipend_min, stipend_max, stipend_text,
     skills, deadline, posted_date, source, source_url, description, positions, duration)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const transaction = db.transaction((items: typeof seedData) => {
    for (const item of items) {
      insert.run(
        item.title, item.company, item.location, item.remote ? 1 : 0,
        item.stipend_min, item.stipend_max, item.stipend_text,
        JSON.stringify(item.skills), item.deadline, item.posted_date,
        item.source, item.source_url, item.description, item.positions, item.duration
      );
    }
  });

  transaction(seedData);
  console.log(`Seeded ${seedData.length} internships`);
  return seedData.length;
}

function futureDate(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

function daysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().split('T')[0];
}
