import type { GitHubRepo } from "./types.ts";

const SEARCH_QUERIES = [
  "stars:>10000",
  "stars:5000..10000 language:rust",
  "stars:5000..10000 language:go",
  "stars:5000..10000 language:typescript",
  "stars:5000..10000 language:python",
  "stars:1000..5000 topic:cli",
  "stars:1000..5000 topic:game",
  "stars:2000..8000 language:swift",
  "stars:2000..8000 language:kotlin",
  "created:>2024-01-01 stars:>1000",
  "created:>2024-06-01 stars:>500",
  "topic:machine-learning stars:>3000",
  "topic:web stars:>5000",
  "topic:security stars:>2000",
  "stars:3000..7000 language:java",
];

function shuffleArray<T>(arr: T[]): T[] {
  const result = [...arr];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export interface FetchResult {
  repos: GitHubRepo[];
  rateLimitRemaining: number;
  rateLimitReset: number | null;
}

export async function fetchRandomRepos(seenIds: Set<number>): Promise<FetchResult> {
  const query = SEARCH_QUERIES[Math.floor(Math.random() * SEARCH_QUERIES.length)];
  const page = Math.floor(Math.random() * 5) + 1;
  const url = `https://api.github.com/search/repositories?q=${encodeURIComponent(query)}&per_page=30&page=${page}&sort=stars`;

  const response = await fetch(url, {
    headers: { Accept: "application/vnd.github.v3+json" },
  });

  const rateLimitRemaining = parseInt(response.headers.get("X-RateLimit-Remaining") ?? "10", 10);
  const rateLimitResetHeader = response.headers.get("X-RateLimit-Reset");
  const rateLimitReset = rateLimitResetHeader ? parseInt(rateLimitResetHeader, 10) * 1000 : null;

  if (!response.ok) {
    if (response.status === 403) {
      return { repos: [], rateLimitRemaining: 0, rateLimitReset };
    }
    throw new Error(`GitHub API error: ${response.status}`);
  }

  const data = (await response.json()) as { items: GitHubRepo[] };
  const repos = shuffleArray(data.items).filter((repo) => !seenIds.has(repo.id));

  return { repos, rateLimitRemaining, rateLimitReset };
}
