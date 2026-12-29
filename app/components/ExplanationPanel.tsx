interface ExplanationPanelProps {
  explanation: string;
  isVisible: boolean;
}

export default function ExplanationPanel({ explanation, isVisible }: Readonly<ExplanationPanelProps>) {
  if (!explanation) return null;

  return (
    <section aria-label="Explanation" className={isVisible ? undefined : "invisible"}>
      <p className="max-w-[60ch] text-2xl leading-snug lg:text-3xl lg:leading-snug">{explanation}</p>
    </section>
  );
}
