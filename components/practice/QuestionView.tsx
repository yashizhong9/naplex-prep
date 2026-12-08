import type { Question } from "@/lib/types";
import { DomainBadge, VerifyBadge } from "@/components/ui";
import { WeekChip } from "@/components/flashcards/CardFaces";
import { itemWeekId } from "@/lib/roadmap";

const LETTERS = "ABCDE";

export function QuestionMeta({ question }: { question: Question }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {question.domains.map((d) => (
        <DomainBadge key={d} domain={d} />
      ))}
      {question.topic && (
        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-600">{question.topic}</span>
      )}
      <WeekChip weekId={itemWeekId(question)} />
      {question.needsVerification && <VerifyBadge title={question.source} />}
    </div>
  );
}

interface Props {
  question: Question;
  selected: number | null;
  onSelect?: (index: number) => void;
  /** Show which answer is right (and whether the selected one was wrong). */
  reveal: boolean;
}

export default function QuestionView({ question, selected, onSelect, reveal }: Props) {
  return (
    <div>
      <p className="whitespace-pre-line text-base font-medium leading-relaxed text-slate-900">{question.stem}</p>
      <ul className="mt-4 space-y-2" role="radiogroup" aria-label="Answer choices">
        {question.options.map((opt, i) => {
          const isSelected = selected === i;
          const isCorrect = i === question.correctIndex;
          let style = "border-slate-200 bg-white hover:border-indigo-300 hover:bg-indigo-50/40";
          if (!reveal && isSelected) style = "border-indigo-500 bg-indigo-50 ring-1 ring-indigo-500";
          if (reveal && isCorrect) style = "border-emerald-500 bg-emerald-50 ring-1 ring-emerald-500";
          else if (reveal && isSelected) style = "border-red-400 bg-red-50 ring-1 ring-red-400";
          else if (reveal) style = "border-slate-200 bg-white opacity-70";
          return (
            <li key={i}>
              <button
                type="button"
                role="radio"
                aria-checked={isSelected}
                disabled={reveal || !onSelect}
                onClick={() => onSelect?.(i)}
                className={`flex w-full items-start gap-3 rounded-lg border px-3 py-2.5 text-left text-sm transition disabled:cursor-default ${style}`}
              >
                <span className="mt-px font-semibold text-slate-500">{LETTERS[i]}.</span>
                <span className="flex-1 text-slate-900">{opt}</span>
                {reveal && isCorrect && <span className="text-xs font-semibold text-emerald-700">Correct</span>}
                {reveal && isSelected && !isCorrect && <span className="text-xs font-semibold text-red-700">Your answer</span>}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function Rationale({ question }: { question: Question }) {
  return (
    <div className="rounded-lg bg-slate-50 p-4">
      <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">Step-by-step rationale</p>
      <p className="whitespace-pre-line font-mono text-[13px] leading-relaxed text-slate-800">{question.rationale}</p>
      {question.trap && (
        <p className="mt-2 text-sm">
          <span className="font-semibold text-red-700">Trap: </span>
          <span className="text-red-900">{question.trap}</span>
        </p>
      )}
      {question.source && (
        <p className={`mt-2 text-xs ${question.needsVerification ? "text-yellow-800" : "text-slate-500"}`}>Source: {question.source}</p>
      )}
    </div>
  );
}
