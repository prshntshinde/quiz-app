"use client";

import { useCountdown } from "react-countdown-circle-timer";
import { cn } from "@/lib/utils";

const URGENT_SECONDS = 10;

interface QuizTimerProps {
  seconds: number;
  isPlaying: boolean;
  onComplete?: () => void;
}

/** Seconds left, plus a bar across the top of the question screen. */
export default function QuizTimer({ seconds, isPlaying, onComplete }: Readonly<QuizTimerProps>) {
  const { remainingTime, elapsedTime } = useCountdown({
    isPlaying,
    duration: seconds,
    colors: "#000000",
    onComplete: () => onComplete?.(),
  });
  const isUrgent = remainingTime <= URGENT_SECONDS;

  return (
    <div role="timer" aria-label={remainingTime === 0 ? "Time is up" : `${remainingTime} seconds remaining`}>
      <div className="absolute inset-x-0 top-0 h-3 bg-tile" aria-hidden="true">
        <div
          className={cn("h-full", isUrgent ? "bg-rose-400" : "bg-teal-400")}
          style={{ width: `${Math.max(0, 1 - elapsedTime / seconds) * 100}%` }}
        />
      </div>
      <span className={cn("text-6xl font-bold leading-none tabular-nums sm:text-8xl", isUrgent && "text-rose-300")}>
        {remainingTime === 0 ? "Time up" : remainingTime}
      </span>
      <span className="sr-only" role="alert">
        {remainingTime === 0 ? "Time is up" : ""}
      </span>
    </div>
  );
}
