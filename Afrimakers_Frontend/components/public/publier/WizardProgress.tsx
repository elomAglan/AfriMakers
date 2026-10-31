// components/public/publier/WizardProgress.tsx
import { Check } from "lucide-react";

type Props = {
  current: number;
  steps: string[];
};

export function WizardProgress({ current, steps }: Props) {
  return (
    <ol className="mb-8 flex items-center gap-2">
      {steps.map((label, i) => {
        const isDone = i < current;
        const isActive = i === current;
        return (
          <li key={label} className="flex flex-1 items-center gap-2">
            <div
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold transition ${
                isDone
                  ? "bg-primary text-white"
                  : isActive
                  ? "border-2 border-primary bg-white text-primary"
                  : "border-2 border-gray-200 bg-white text-gray-400"
              }`}
            >
              {isDone ? <Check className="h-4 w-4" /> : i + 1}
            </div>
            <span
              className={`hidden truncate text-xs font-medium sm:block ${
                isActive ? "text-gray-900" : "text-gray-400"
              }`}
            >
              {label}
            </span>
            {i < steps.length - 1 && (
              <div
                className={`h-0.5 flex-1 rounded-full ${
                  isDone ? "bg-primary" : "bg-gray-200"
                }`}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}