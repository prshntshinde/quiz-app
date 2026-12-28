interface ExplanationPanelProps {
  explanation: string;
  isVisible: boolean;
}

export default function ExplanationPanel({ explanation, isVisible }: Readonly<ExplanationPanelProps>) {
  if (!isVisible) return null;

  return (
    <section aria-label="Explanation">
      <p className="max-w-[60ch] text-2xl leading-snug lg:text-3xl lg:leading-snug">{explanation || "No explanation provided."}</p>
    </section>
  );
}
