import { forwardRef, type TextareaHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  readonly label?: string;
  readonly helper?: string;
  readonly error?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { label, helper, error, className, id, ...rest },
  ref,
) {
  const textareaId = id ?? rest.name;
  const describedBy = error ? `${textareaId}-error` : helper ? `${textareaId}-helper` : undefined;
  return (
    <div className="flex flex-col gap-1.5">
      {label ? (
        <label htmlFor={textareaId} className="text-caption-strong text-primary-900">
          {label}
        </label>
      ) : null}
      <textarea
        ref={ref}
        id={textareaId}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        rows={rest.rows ?? 4}
        className={cn(
          'min-h-[6rem] rounded-control border bg-surface px-3 py-2 text-base leading-6 outline-none transition-colors placeholder:text-text-muted',
          error ? 'border-danger' : 'border-border focus:border-primary-700',
          className,
        )}
        {...rest}
      />
      {error ? (
        <p id={`${textareaId}-error`} className="text-caption text-danger">
          {error}
        </p>
      ) : helper ? (
        <p id={`${textareaId}-helper`} className="text-caption text-text-muted">
          {helper}
        </p>
      ) : null}
    </div>
  );
});
