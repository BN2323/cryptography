// STUDY COPY for Ki Arifin. Read it, do not commit it. The real file is cryptography/web/src/components/controls.tsx

import { useId, type CSSProperties } from "react";

export function Slider({ label, value, max, color, onChange }: {
  label: string; value: number; max: number; color: "red" | "blue"; onChange: (value: number) => void;
}) {
  const style = {
    "--fill": `${(100 * value) / max}%`,
    "--slider": `var(--color-mail-${color})`,
  } as CSSProperties;
  return (
    <label className="grid gap-2">
      <span className="flex items-baseline justify-between"><span>{label}</span><strong className="font-mono text-2xl">{value}%</strong></span>
      <input type="range" className="slider" style={style} min={0} max={max} value={value} onChange={event => onChange(event.target.valueAsNumber)} />
    </label>
  );
}

/** A row of buttons for picking one option. Arrow keys work because these are radio inputs. */
export function Choice<T extends string | number>({ label, value, options, onChange }: {
  label: string; value: T; options: { value: T; label: string }[]; onChange: (value: T) => void;
}) {
  const name = useId();
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2">{label}</legend>
      <div className="flex flex-wrap gap-1.5">
        {options.map(option => (
          <label key={option.value} className="choice">
            <input type="radio" className="sr-only" name={name} checked={option.value === value} onChange={() => onChange(option.value)} />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
