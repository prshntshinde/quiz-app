"use client";

import { useState, useSyncExternalStore } from "react";
import { MAX_TEAMS, TIMER_OPTIONS } from "@/lib/constants";
import { loadQuizRecords, saveQuizRecord } from "@/lib/quizStorage";

interface ContestSettings {
  seconds: number;
  teams: number;
  /** Teams that have used their 50-50 in this quiz. */
  usedTeams: number[];
}

const STORAGE_KEY = "quiz-app-contest";
const DEFAULTS: ContestSettings = { seconds: TIMER_OPTIONS[0], teams: 4, usedTeams: [] };

const isTeam = (value: unknown): value is number =>
  Number.isInteger(value) && Number(value) >= 1 && Number(value) <= MAX_TEAMS;

function load(quizId: string): ContestSettings {
  const saved = loadQuizRecords<Partial<ContestSettings> | null>(STORAGE_KEY)[quizId];
  return {
    seconds: TIMER_OPTIONS.find((option) => option === saved?.seconds) ?? DEFAULTS.seconds,
    teams: isTeam(saved?.teams) ? saved.teams : DEFAULTS.teams,
    usedTeams: Array.isArray(saved?.usedTeams) ? saved.usedTeams.filter(isTeam) : [],
  };
}

/** The host's timer length, team count and used 50-50s, remembered per quiz in this browser. */
export function useContestSettings(quizId: string) {
  const [settings, setSettings] = useState(() => load(quizId));
  const mounted = useSyncExternalStore(() => () => {}, () => true, () => false);

  const update = (change: Partial<ContestSettings>) => {
    const updated = { ...settings, ...change };
    setSettings(updated);
    saveQuizRecord(STORAGE_KEY, quizId, updated);
  };

  return { ...(mounted ? settings : DEFAULTS), update };
}
