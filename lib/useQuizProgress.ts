"use client";

import { useCallback, useState, useSyncExternalStore } from "react";

type Answered = Record<string, boolean>;

const STORAGE_KEY = "quiz-app-progress";

function loadAll(): Record<string, Answered> {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}") ?? {};
  } catch {
    return {};
  }
}

/** Re-reads storage first, so another tab's progress on other quizzes is kept. */
function save(quizId: string, answered: Answered) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...loadAll(), [quizId]: answered }));
  } catch {
    console.warn("Failed to save quiz progress to localStorage");
  }
}

export function useQuizProgress(quizId: string) {
  const [answered, setAnswered] = useState<Answered>(() => loadAll()[quizId] ?? {});
  const mounted = useSyncExternalStore(() => () => {}, () => true, () => false);

  const markAnswered = useCallback(
    (questionId: number) => {
      const updated = { ...loadAll()[quizId], ...answered, [questionId]: true };
      setAnswered(updated);
      save(quizId, updated);
    },
    [quizId, answered]
  );

  const resetProgress = useCallback(() => {
    setAnswered({});
    save(quizId, {});
  }, [quizId]);

  const isAnswered = (questionId: number) => mounted && !!answered[questionId];

  return { isAnswered, markAnswered, resetProgress };
}
