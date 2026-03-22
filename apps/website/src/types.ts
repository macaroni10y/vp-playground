export interface GitHubRepo {
  id: number;
  name: string;
  full_name: string;
  owner: {
    login: string;
    avatar_url: string;
  };
  html_url: string;
  description: string | null;
  stargazers_count: number;
  forks_count: number;
  language: string | null;
  topics: string[];
  created_at: string;
  updated_at: string;
  open_issues_count: number;
  license: { spdx_id: string } | null;
}

export interface RepoStoreState {
  repos: GitHubRepo[];
  currentIndex: number;
  loading: boolean;
  rateLimitRemaining: number;
  rateLimitReset: number | null;
}
