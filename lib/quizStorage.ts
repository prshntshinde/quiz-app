/** Reads one browser-saved record per quiz. Missing or broken data gives an empty object. */
export function loadQuizRecords<T>(key: string): Record<string, T> {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(localStorage.getItem(key) ?? "{}") ?? {};
  } catch {
    return {};
  }
}

/** Re-reads storage first, so another tab's changes to other quizzes are kept. */
export function saveQuizRecord<T>(key: string, quizId: string, record: T) {
  try {
    localStorage.setItem(key, JSON.stringify({ ...loadQuizRecords<T>(key), [quizId]: record }));
  } catch {
    console.warn(`Failed to save ${key} to localStorage`);
  }
}
