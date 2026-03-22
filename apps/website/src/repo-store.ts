import { fetchRandomRepos } from "./api.ts";
import type { GitHubRepo, RepoStoreState } from "./types.ts";

type Subscriber = () => void;

let state: RepoStoreState = {
  repos: [],
  currentIndex: 0,
  loading: false,
  rateLimitRemaining: 10,
  rateLimitReset: null,
};

const seenIds = new Set<number>();
const subscribers = new Set<Subscriber>();

function notify() {
  subscribers.forEach((cb) => cb());
}

function setState(patch: Partial<RepoStoreState>) {
  state = { ...state, ...patch };
  notify();
}

export function subscribe(callback: Subscriber): () => void {
  subscribers.add(callback);
  return () => subscribers.delete(callback);
}

export function getSnapshot(): RepoStoreState {
  return state;
}

export function setCurrentIndex(index: number) {
  setState({ currentIndex: index });
}

export async function loadMore(): Promise<void> {
  if (state.loading) return;
  if (state.rateLimitRemaining <= 0) return;

  setState({ loading: true });

  try {
    const result = await fetchRandomRepos(seenIds);

    const newRepos: GitHubRepo[] = [];
    for (const repo of result.repos) {
      if (!seenIds.has(repo.id)) {
        seenIds.add(repo.id);
        newRepos.push(repo);
      }
    }

    setState({
      repos: [...state.repos, ...newRepos],
      loading: false,
      rateLimitRemaining: result.rateLimitRemaining,
      rateLimitReset: result.rateLimitReset,
    });
  } catch {
    setState({ loading: false });
  }
}
