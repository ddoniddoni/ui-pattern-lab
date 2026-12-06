"use client";
export function FilterChips({
  options,
  selected,
  onChange,
}: {
  options: readonly string[];
  selected: readonly string[];
  onChange: (value: string[]) => void;
}) {
  const active = new Set(selected);
  return (
    <div className="lab-chip-group" role="group" aria-label="자료 조건">
      {options.map((option) => (
        <button
          type="button"
          key={option}
          aria-pressed={active.has(option)}
          onClick={() =>
            onChange(
              active.has(option)
                ? selected.filter((s) => s !== option)
                : [...selected, option],
            )
          }
        >
          {option}
        </button>
      ))}
      <button
        type="button"
        disabled={!selected.length}
        onClick={() => onChange([])}
      >
        모두 해제
      </button>
    </div>
  );
}
