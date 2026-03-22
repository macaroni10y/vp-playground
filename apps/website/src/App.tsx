import { useSyncExternalStore, useCallback, useRef } from "react";
import { subscribe, getSnapshot, loadMore, setCurrentIndex } from "./repo-store.ts";
import { useScrollTracker } from "./hooks/useScrollTracker.ts";
import { RepoCard } from "./components/RepoCard.tsx";
import { LoadingCard } from "./components/LoadingCard.tsx";

export function App() {
  const { repos, loading, rateLimitRemaining, rateLimitReset } = useSyncExternalStore(
    subscribe,
    getSnapshot,
  );

  const handleIndexChange = useCallback(
    (index: number) => {
      setCurrentIndex(index);
      if (index >= repos.length - 3) {
        void loadMore();
      }
    },
    [repos.length],
  );

  const { feedRef } = useScrollTracker({
    cardCount: repos.length,
    onIndexChange: handleIndexChange,
  });

  const initialLoadTriggered = useRef(false);
  const feedRefCallback = useCallback(
    (el: HTMLDivElement | null) => {
      (feedRef as React.MutableRefObject<HTMLDivElement | null>).current = el;
      if (el && !initialLoadTriggered.current) {
        initialLoadTriggered.current = true;
        void loadMore();
      }
    },
    [feedRef],
  );

  const rateLimitExhausted = rateLimitRemaining <= 0 && repos.length === 0 && !loading;

  return (
    <div id="app">
      <div className="feed" ref={feedRefCallback}>
        {repos.map((repo, i) => (
          <RepoCard key={repo.id} repo={repo} index={i} isFirst={i === 0} />
        ))}

        {loading ? <LoadingCard /> : null}

        {rateLimitExhausted ? (
          <article className="card card--rate-limit">
            <div className="card-content">
              <h1 className="card-repo-name">レート制限に達しました</h1>
              <p className="card-description">
                GitHub API のレート制限に達しました。
                {rateLimitReset !== null ? (
                  <>
                    {" "}
                    {new Date(rateLimitReset).toLocaleTimeString("ja-JP")} 頃にリセットされます。
                  </>
                ) : null}
              </p>
            </div>
          </article>
        ) : null}
      </div>
    </div>
  );
}
