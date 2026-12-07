import "./step-indicator.css";

import { Check } from "lucide-react";

export function StepIndicator({
  label,
  steps,
  current,
}: {
  label: string;
  steps: readonly string[];
  current: string;
}) {
  const active = steps.indexOf(current);
  return (
    <div className="step-indicator">
      <p>{label}</p>
      <ol aria-label={label}>
        {steps.map((name, index) => (
          <li
            key={name}
            data-complete={index < active}
            aria-current={index === active ? "step" : undefined}
          >
            <span aria-hidden="true">
              {index < active ? <Check size="1.15em" /> : index + 1}
            </span>
            {name}
          </li>
        ))}
      </ol>
    </div>
  );
}
