import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface RadioOption<Value extends string = string> {
  readonly value: Value;
  readonly label: string;
  readonly description?: string;
}

export interface RadioGroupProps<Value extends string = string> {
  readonly name: string;
  readonly options: readonly RadioOption<Value>[];
  readonly value: Value | null;
  readonly onChange: (value: Value) => void;
  readonly columns?: 2 | 3;
  readonly label?: string;
  readonly error?: string;
  readonly describedBy?: string;
}

export function RadioGroup<Value extends string>({
  name,
  options,
  value,
  onChange,
  columns = 3,
  label,
  error,
  describedBy,
}: RadioGroupProps<Value>): ReactNode {
  const errorId = error ? `${name}-error` : undefined;
  return (
    <fieldset className="flex flex-col gap-2" aria-describedby={describedBy ?? errorId}>
      {label ? (
        <legend className="text-caption-strong text-primary-900">{label}</legend>
      ) : null}
      <div
        className={cn(
          'grid gap-3',
          columns === 2 ? 'grid-cols-2' : 'grid-cols-1 sm:grid-cols-3',
        )}
      >
        {options.map((opt) => {
          const selected = opt.value === value;
          const id = `${name}-${opt.value}`;
          return (
            <label
              key={opt.value}
              htmlFor={id}
              className={cn(
                'flex min-h-12 cursor-pointer items-start gap-3 rounded-control border bg-surface p-3 transition-colors',
                selected
                  ? 'border-primary-700 bg-primary-50'
                  : error
                    ? 'border-danger'
                    : 'border-border hover:bg-surface-alt',
              )}
            >
              <input
                id={id}
                type="radio"
                name={name}
                value={opt.value}
                checked={selected}
                onChange={() => onChange(opt.value)}
                className="peer sr-only"
              />
              <span
                aria-hidden="true"
                className={cn(
                  'mt-0.5 h-5 w-5 shrink-0 rounded-full border-2 transition-colors',
                  selected
                    ? 'border-primary-700 bg-primary-700 ring-4 ring-primary-50'
                    : 'border-border bg-surface',
                )}
              />
              <span className="flex flex-col gap-0.5">
                <span className="text-base text-primary-900">{opt.label}</span>
                {opt.description ? (
                  <span className="text-caption text-text-muted">{opt.description}</span>
                ) : null}
              </span>
            </label>
          );
        })}
      </div>
      {error ? (
        <p id={errorId} className="text-caption text-danger">
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}
