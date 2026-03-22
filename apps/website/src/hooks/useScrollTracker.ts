import { useCallback, useEffect, useRef } from "react";

interface UseScrollTrackerOptions {
  cardCount: number;
  onIndexChange: (index: number) => void;
}

export function useScrollTracker({ cardCount, onIndexChange }: UseScrollTrackerOptions) {
  const feedRef = useRef<HTMLDivElement>(null);
  const onIndexChangeRef = useRef(onIndexChange);
  onIndexChangeRef.current = onIndexChange;
  const currentIndexRef = useRef(0);

  useEffect(() => {
    const feed = feedRef.current;
    if (!feed) return;

    const cards = feed.querySelectorAll<HTMLElement>(".card");
    if (cards.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
            const index = parseInt((entry.target as HTMLElement).dataset.index ?? "0", 10);
            currentIndexRef.current = index;
            requestAnimationFrame(() => {
              onIndexChangeRef.current(index);
            });
          }
        }
      },
      { threshold: 0.5 },
    );

    cards.forEach((card) => observer.observe(card));
    return () => observer.disconnect();
  }, [cardCount]);

  const scrollToIndex = useCallback((index: number) => {
    const feed = feedRef.current;
    if (!feed) return;
    const card = feed.querySelector<HTMLElement>(`[data-index="${index}"]`);
    if (card) {
      card.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const current = currentIndexRef.current;

      if (e.key === "ArrowDown" || e.key === "j" || (e.key === " " && !e.shiftKey)) {
        e.preventDefault();
        scrollToIndex(current + 1);
      } else if (e.key === "ArrowUp" || e.key === "k" || (e.key === " " && e.shiftKey)) {
        e.preventDefault();
        scrollToIndex(current - 1);
      }
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [scrollToIndex]);

  return { feedRef, scrollToIndex };
}
