import { RULES } from "@/lib/constants";

export default function RulesList() {
  return (
    <ol lang="mr" className="gap-x-12 md:columns-2">
      {RULES.map((rule, index) => (
        <li key={rule.id} className="flex break-inside-avoid gap-4 border-t border-border py-3 text-lg leading-relaxed">
          <span className="w-6 shrink-0 text-right font-semibold tabular-nums text-muted-foreground" aria-hidden="true">
            {index + 1}
          </span>
          <span>{rule.text}</span>
        </li>
      ))}
    </ol>
  );
}
