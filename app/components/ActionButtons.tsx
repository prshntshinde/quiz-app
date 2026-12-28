import { cn } from "@/lib/utils";

const primary = "btn btn-primary focus-ring";
const quiet = "btn btn-quiet focus-ring";

interface ActionButtonsProps {
  showOptions: boolean;
  hasSelectedAnswer: boolean;
  hasSubmitted: boolean;
  hasUsedFiftyFifty: boolean;
  onShowOptions: () => void;
  onFiftyFifty: () => void;
  onSubmit: () => void;
  onClose: () => void;
}

export default function ActionButtons({
  showOptions,
  hasSelectedAnswer,
  hasSubmitted,
  hasUsedFiftyFifty,
  onShowOptions,
  onFiftyFifty,
  onSubmit,
  onClose,
}: Readonly<ActionButtonsProps>) {
  return (
    <fieldset className="flex flex-wrap items-center gap-3" aria-label="Quiz actions">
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
          <button type="button" className={quiet} onClick={onFiftyFifty} disabled={hasUsedFiftyFifty}>
            50-50
          </button>
        </>
      )}
      <button type="button" className={cn(hasSubmitted ? primary : quiet, !hasSubmitted && "sm:ml-auto")} onClick={onClose}>
        Back to board
      </button>
    </fieldset>
  );
}
