export interface Job {
  id: string;
  run_id: string | null;
  user_id: string;
  source: "search" | "url";
  source_url: string;
  external_apply_url: string | null;
  title: string;
  company: string;
  location: string;
  salary: string | null;
  job_type: string | null;
  about_role: string | null;
  responsibilities: string[] | null;
  requirements: string[] | null;
  nice_to_have: string[] | null;
  benefits: string[] | null;
  about_company: string | null;
  match_score: number;
  match_reason: string;
  matched_skills: string[] | null;
  missing_skills: string[] | null;
  company_research: unknown | null; // dossier jsonb
  found_at: string;
}
