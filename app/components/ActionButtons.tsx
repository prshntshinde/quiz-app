import { useRef, useState } from "react";
import { cn } from "@/lib/utils";

const primary = "btn btn-primary focus-ring";
const quiet = "btn btn-quiet focus-ring";

interface ActionButtonsProps {
  showOptions: boolean;
  hasSelectedAnswer: boolean;
  hasSubmitted: boolean;
  /** 50-50 was already used on this question. */
  hasUsedFiftyFifty: boolean;
  teams: number;
  /** Teams that have no 50-50 left in this quiz. */
  usedTeams: number[];
  onShowOptions: () => void;
  onFiftyFifty: (team: number) => void;
  onSubmit: () => void;
  onClose: () => void;
}

export default function ActionButtons({
  showOptions,
  hasSelectedAnswer,
  hasSubmitted,
  hasUsedFiftyFifty,
  teams,
  usedTeams,
  onShowOptions,
  onFiftyFifty,
  onSubmit,
  onClose,
}: Readonly<ActionButtonsProps>) {
  const [isChoosingTeam, setIsChoosingTeam] = useState(false);
  const actionsRef = useRef<HTMLFieldSetElement>(null);
  const teamNumbers = Array.from({ length: teams }, (_, i) => i + 1);
  const firstFreeTeam = teamNumbers.find((team) => !usedTeams.includes(team));

  const closeTeamChoice = () => {
    setIsChoosingTeam(false);
    // The pressed button disappears, so keep keyboard focus here.
    actionsRef.current?.focus();
  };

  if (isChoosingTeam) {
    return (
      <fieldset ref={actionsRef} tabIndex={-1} className="flex flex-wrap items-center gap-3 focus:outline-none">
        <legend className="mb-3 text-xl font-medium">Which team is using 50-50?</legend>
        {teamNumbers.map((team) => {
          const isUsed = usedTeams.includes(team);
          return (
            <button
              key={team}
              type="button"
              className={quiet}
              disabled={isUsed}
              autoFocus={team === firstFreeTeam}
              onClick={() => {
                onFiftyFifty(team);
                closeTeamChoice();
              }}
            >
              Team {team}
              {isUsed && " (used)"}
            </button>
          );
        })}
        <button type="button" className={cn(quiet, "sm:ml-auto")} onClick={closeTeamChoice}>
          Cancel
        </button>
      </fieldset>
    );
  }

  return (
    <fieldset
      ref={actionsRef}
      tabIndex={-1}
      className="flex flex-wrap items-center gap-3 focus:outline-none"
      aria-label="Quiz actions"
    >
      {!showOptions && (
        <button type="button" className={primary} onClick={onShowOptions}>
          Show options
        </button>
      )}
      {showOptions && !hasSubmitted && (
        <>
          <button type="button" className={primary} onClick={onSubmit} disabled={!hasSelectedAnswer}>
            Submit answer
          </button>
          <button type="button" className={quiet} onClick={() => setIsChoosingTeam(true)} disabled={hasUsedFiftyFifty || !firstFreeTeam}>
            {firstFreeTeam ? "50-50" : "50-50 used by all teams"}
          </button>
        </>
      )}
      <button type="button" className={cn(hasSubmitted ? primary : quiet, !hasSubmitted && "sm:ml-auto")} onClick={onClose}>
        Back to board
      </button>
    </fieldset>
  );
}
