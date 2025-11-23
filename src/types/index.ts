import { User } from '@supabase/supabase-js';

export interface AuthUser {
  id: string;
  email: string;
  username: string;
  avatar?: string;
}

export interface UserProfile {
  id: string;
  username: string;
  email: string;
  full_name?: string;
  age?: number;
  skills?: string[];
  education?: string;
  experience_years?: number;
  location_preference?: string;
  salary_expectation?: string;
  career_interests?: string[];
  created_at?: string;
  updated_at?: string;
}

export interface Job {
  id: string;
  job_title: string;
  company_name: string;
  required_skills: string[];
  experience_requirement: number;
  salary_range: string;
  location: string;
  job_description: string;
  industry?: string;
  employment_type?: string;
  created_by?: string;
  created_at?: string;
  updated_at?: string;
}

export interface JobRecommendation {
  job: Job;
  matchScore: number;
  reasoning: string;
}

export interface DashboardStats {
  totalUsers: number;
  totalJobs: number;
  recommendedJobsCount: number;
}
