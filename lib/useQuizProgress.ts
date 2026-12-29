"use client";

import { useCallback, useState, useSyncExternalStore } from "react";
import { loadQuizRecords, saveQuizRecord } from "@/lib/quizStorage";

type Answered = Record<string, boolean>;

const STORAGE_KEY = "quiz-app-progress";

export function useQuizProgress(quizId: string) {
  const [answered, setAnswered] = useState<Answered>(() => loadQuizRecords<Answered>(STORAGE_KEY)[quizId] ?? {});
  const mounted = useSyncExternalStore(() => () => {}, () => true, () => false);

  const markAnswered = useCallback(
    (questionId: number) => {
      const updated = { ...loadQuizRecords<Answered>(STORAGE_KEY)[quizId], ...answered, [questionId]: true };
      setAnswered(updated);
      saveQuizRecord(STORAGE_KEY, quizId, updated);
    },
    [quizId, answered]
  );

  const resetProgress = useCallback(() => {
    setAnswered({});
    saveQuizRecord(STORAGE_KEY, quizId, {});
  }, [quizId]);

  const isAnswered = (questionId: number) => mounted && !!answered[questionId];

  return { isAnswered, markAnswered, resetProgress };
}
