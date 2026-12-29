import { Undo2 } from "lucide-react";
import { MAX_TEAMS, TIMER_OPTIONS } from "@/lib/constants";

interface ContestSettingsProps {
  seconds: number;
  teams: number;
  usedTeams: number[];
  onSecondsChange: (seconds: number) => void;
  onTeamsChange: (teams: number) => void;
  onRestoreFiftyFifty: (team: number) => void;
}

const TEAM_COUNTS = Array.from({ length: MAX_TEAMS }, (_, i) => i + 1);

/** What the host sets before a round: timer length and teams, plus who has used 50-50. */
export default function ContestSettings({
  seconds,
  teams,
  usedTeams,
  onSecondsChange,
  onTeamsChange,
  onRestoreFiftyFifty,
}: Readonly<ContestSettingsProps>) {
  const used = usedTeams.filter((team) => team <= teams).sort((a, b) => a - b);

  return (
    <div className="mb-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-lg dark:[color-scheme:dark]">
      <fieldset className="flex items-center gap-3">
        <legend className="float-left mr-3 text-muted-foreground">Timer</legend>
        {TIMER_OPTIONS.map((option) => (
          <label key={option} className="flex min-h-11 cursor-pointer items-center gap-2 font-medium tabular-nums">
            <input
              type="radio"
              name="timer"
              className="focus-ring h-5 w-5 accent-primary"
              checked={seconds === option}
              onChange={() => onSecondsChange(option)}
            />
            {option} s
          </label>
        ))}
      </fieldset>

      <label className="flex items-center gap-3 text-muted-foreground">
        Teams
        <select
          value={teams}
          onChange={(e) => onTeamsChange(Number(e.target.value))}
          className="focus-ring min-h-11 rounded-lg border border-input bg-background px-3 font-medium tabular-nums text-foreground"
        >
          {TEAM_COUNTS.map((count) => (
            <option key={count} value={count}>
              {count}
            </option>
          ))}
        </select>
      </label>

      {used.length > 0 && (
        <div className="flex flex-wrap items-center gap-x-1">
          <span className="mr-2 text-muted-foreground">50-50 used</span>
          {used.map((team) => (
            <button
              key={team}
              type="button"
              onClick={() => onRestoreFiftyFifty(team)}
              aria-label={`Give 50-50 back to team ${team}`}
              title="Give 50-50 back"
              className="focus-ring flex min-h-11 items-center gap-2 rounded-lg px-3 font-medium hover:bg-secondary"
            >
              Team {team}
              <Undo2 className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
