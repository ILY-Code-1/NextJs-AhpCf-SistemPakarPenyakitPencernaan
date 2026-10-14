import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  readonly label?: string;
  readonly helper?: string;
  readonly error?: string;
  readonly prefixIcon?: ReactNode;
  readonly suffix?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, helper, error, prefixIcon, suffix, className, id, ...rest },
  ref,
) {
  const inputId = id ?? rest.name;
  const describedBy = error ? `${inputId}-error` : helper ? `${inputId}-helper` : undefined;
  return (
    <div className="flex flex-col gap-1.5">
      {label ? (
        <label htmlFor={inputId} className="text-caption-strong text-primary-900">
          {label}
        </label>
      ) : null}
      <div
        className={cn(
          'flex h-12 items-center gap-2 rounded-control border bg-surface px-3 transition-colors',
          error ? 'border-danger' : 'border-border focus-within:border-primary-700',
        )}
      >
        {prefixIcon ? <span className="text-text-muted">{prefixIcon}</span> : null}
        <input
          ref={ref}
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            'flex-1 bg-transparent outline-none text-base placeholder:text-text-muted',
            className,
          )}
          {...rest}
        />
        {suffix ? <span className="text-text-muted text-sm">{suffix}</span> : null}
      </div>
      {error ? (
        <p id={`${inputId}-error`} className="text-caption text-danger">
          {error}
        </p>
      ) : helper ? (
        <p id={`${inputId}-helper`} className="text-caption text-text-muted">
          {helper}
        </p>
      ) : null}
    </div>
  );
});
