export interface Internship {
  id: number | string;
  title: string;
  company: string;
  location: string;
  remote: boolean;
  stipend_min: number;
  stipend_max: number;
  stipend_text: string;
  skills: string[];
  deadline: string;
  deadline_status?: string;
  posted_date: string;
  source: string;
  source_url: string;
  description: string;
  positions: number;
  duration: string;
  logo?: string;
  [key: string]: unknown;
}

export interface Application {
  id?: number;
  internship_id: number | string;
  status: 'saved' | 'applied' | 'ignored' | 'interview' | 'offered' | 'rejected';
  notes: string;
  applied_date: string;
  created_at?: string;
  updated_at?: string;
}

export interface FilterOptions {
  search: string;
  skill: string;
  location: string;
  remote: boolean | null;
  stipend_min: number;
  stipend_max: number;
  source: string;
  status: string;
}
