"use client";

import { useState, useRef } from "react";
import Modal from "@/app/components/Modal";
import QuizTimer from "@/app/components/QuizTimer";
import AnswerOption, { type OptionStatus } from "@/app/components/AnswerOption";
import QuestionHeader from "@/app/components/QuestionHeader";
import AnswerStatus, { type AnswerStatusType } from "@/app/components/AnswerStatus";
import ExplanationPanel from "@/app/components/ExplanationPanel";
import ActionButtons from "@/app/components/ActionButtons";
import { CLOCK_AUDIO_PATH, CLOCK_AUDIO_SECONDS } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface QuestionProps {
  question_id: number;
  question: string;
  option1: string;
  option2: string;
  option3: string;
  option4: string;
  answer: number;
  explanation: string;
  seconds: number;
  teams: number;
  usedTeams: number[];
  onFiftyFifty: (team: number) => void;
  isAnswered?: boolean;
  onAnswered?: (questionId: number) => void;
}

function getSecureRandomIndex(max: number): number {
  const array = new Uint32Array(1);
  crypto.getRandomValues(array);
  return array[0] % max;
}

export default function Question({
  question_id,
  question,
  option1,
  option2,
  option3,
  option4,
  answer,
  explanation,
  seconds,
  teams,
  usedTeams,
  onFiftyFifty,
  isAnswered = false,
  onAnswered,
}: Readonly<QuestionProps>) {
  const [showModal, setShowModal] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [answerStatus, setAnswerStatus] = useState<AnswerStatusType>("");
  const [showExplanation, setShowExplanation] = useState(false);
  const [showOptions, setShowOptions] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [optionStatus, setOptionStatus] = useState<Record<number, OptionStatus>>({});
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const stopTimer = () => {
    setIsPlaying((prev) => !prev);
  };

  const handleSelectAnswer = (index: number) => {
    if (optionStatus[index] !== "fifty_fifty") {
      setSelectedAnswer(index);
    }
  };

  const handleSubmit = () => {
    if (selectedAnswer === null) return;

    const newStatus: Record<number, OptionStatus> = {};

    if (answer === selectedAnswer) {
      newStatus[selectedAnswer] = "correct";
      setAnswerStatus("Correct");
    } else {
      newStatus[selectedAnswer] = "wrong";
      newStatus[answer] = "correct";
      setAnswerStatus("Wrong");
    }

    setShowExplanation(true);
    audioRef.current?.pause();
    setIsPlaying(false);
    setOptionStatus(newStatus);

    onAnswered?.(question_id);
  };

  const handleShowOptions = () => {
    setShowOptions(true);
    stopTimer();
    // Start partway in on short rounds, so the sound always ends with the timer.
    if (audioRef.current) audioRef.current.currentTime = CLOCK_AUDIO_SECONDS - seconds;
    // Stopping the sound before it has loaded rejects this promise; that is expected.
    audioRef.current?.play()?.catch(() => {});
  };

  const handleFiftyFifty = (team: number) => {
    onFiftyFifty(team);
    const remainingOptions = [0, 1, 2, 3].filter((i) => i !== answer);

    const firstRemoveIndex = getSecureRandomIndex(remainingOptions.length);
    const firstToRemove = remainingOptions[firstRemoveIndex];
    const updatedStatus1: Record<number, OptionStatus> = { ...optionStatus, [firstToRemove]: "fifty_fifty" };

    remainingOptions.splice(firstRemoveIndex, 1);
    const secondRemoveIndex = getSecureRandomIndex(remainingOptions.length);
    const secondToRemove = remainingOptions[secondRemoveIndex];
    const updatedStatus2: Record<number, OptionStatus> = { ...updatedStatus1, [secondToRemove]: "fifty_fifty" };

    setOptionStatus(updatedStatus2);
    if (selectedAnswer !== null && updatedStatus2[selectedAnswer] === "fifty_fifty") {
      setSelectedAnswer(null);
    }
  };

  const handleClose = () => {
    setShowModal(false);
    setSelectedAnswer(null);
    setAnswerStatus("");
    setShowExplanation(false);
    setShowOptions(false);
    setIsPlaying(false);
    setOptionStatus({});
    audioRef.current?.pause();
  };

  const handleTimerComplete = () => {
    audioRef.current?.pause();
    setIsPlaying(false);
  };

  const options = [option1, option2, option3, option4];
  const labels = ["A", "B", "C", "D"];
  const hasUsedFiftyFifty = Object.values(optionStatus).includes("fifty_fifty");

  return (
    <>
      <button
        type="button"
        className={cn(
          "focus-ring flex h-full w-full flex-col items-center justify-center rounded-lg text-5xl font-bold leading-none tabular-nums transition-colors sm:text-6xl xl:text-7xl",
          isAnswered ? "border border-input text-muted-foreground hover:bg-secondary" : "bg-tile text-white hover:bg-tile/90"
        )}
        onClick={() => setShowModal(true)}
        aria-label={`Open question ${question_id}${isAnswered ? ", answered" : ""}`}
      >
        {question_id}
        {isAnswered && <span className="mt-2 text-base font-medium">Answered</span>}
      </button>

      <Modal isVisible={showModal} onClose={handleClose} title={`Question ${question_id}`} fullScreen>
        <div className="flex min-h-full flex-col gap-8 px-4 pb-6 pt-8 sm:px-8 lg:px-12 lg:pb-8">
          <QuestionHeader questionId={question_id} question={question}>
            {showOptions && <QuizTimer seconds={seconds} isPlaying={isPlaying} onComplete={handleTimerComplete} />}
          </QuestionHeader>

          <div className="flex flex-col gap-6 sm:mt-auto">
            {showOptions ? (
              <fieldset className="grid gap-3 md:grid-cols-2" aria-label="Answer options">
                {options.map((option, index) => (
                  <AnswerOption
                    key={labels[index]}
                    id={`option-${index}`}
                    label={labels[index]}
                    text={option}
                    index={index}
                    isSelected={selectedAnswer === index}
                    status={optionStatus[index]}
                    disabled={!!answerStatus}
                    onSelect={handleSelectAnswer}
                  />
                ))}
              </fieldset>
            ) : (
              <p className="text-xl text-muted-foreground">
                Showing the options starts the {seconds}-second timer.
              </p>
            )}

            {/* From tablet up, the result shares a cell with the buttons and keeps its space, so the options never move. */}
            <div className={cn("grid gap-6", showOptions && "sm:min-h-24 sm:items-start")}>
              {showOptions && (
                <div className={cn("space-y-2 sm:col-start-1 sm:row-start-1 sm:pr-48", !answerStatus && "max-sm:hidden")}>
                  <AnswerStatus status={answerStatus} />
                  <ExplanationPanel explanation={explanation} isVisible={showExplanation} />
                </div>
              )}

              <div className="sm:col-start-1 sm:row-start-1">
                <ActionButtons
                  showOptions={showOptions}
                  hasSelectedAnswer={selectedAnswer !== null}
                  hasSubmitted={!!answerStatus}
                  hasUsedFiftyFifty={hasUsedFiftyFifty}
                  teams={teams}
                  usedTeams={usedTeams}
                  onShowOptions={handleShowOptions}
                  onFiftyFifty={handleFiftyFifty}
                  onSubmit={handleSubmit}
                  onClose={handleClose}
                />
              </div>
            </div>
          </div>
        </div>
      </Modal>

      <audio ref={audioRef} data-testid="clock-audio" src={CLOCK_AUDIO_PATH} preload="auto" tabIndex={-1} aria-label="Timer countdown sound">
        <track kind="captions" src="" label="No captions available" />
        Timer countdown sound
      </audio>
    </>
  );
}
