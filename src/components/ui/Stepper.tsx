import { Check } from 'lucide-react';
import { Fragment } from 'react';
import { cn } from '@/lib/cn';

export interface StepperStep {
  readonly label: string;
}

export interface StepperProps {
  readonly steps: readonly StepperStep[];
  readonly activeIndex: number;
  readonly className?: string;
}

export function Stepper({ steps, activeIndex, className }: StepperProps) {
  return (
    <ol className={cn('flex w-full items-center gap-3', className)} aria-label="Langkah">
      {steps.map((step, i) => {
        const isActive = i === activeIndex;
        const isDone = i < activeIndex;
        const isLast = i === steps.length - 1;
        return (
          <Fragment key={step.label}>
            <li
              className="flex items-center gap-2 whitespace-nowrap"
              aria-current={isActive ? 'step' : undefined}
            >
              <span
                className={cn(
                  'inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-caption-strong',
                  isDone
                    ? 'border-primary-700 bg-primary-700 text-white'
                    : isActive
                      ? 'border-primary-700 bg-primary-700 text-white'
                      : 'border-border bg-surface text-text-muted',
                )}
                aria-hidden="true"
              >
                {isDone ? <Check className="h-4 w-4" strokeWidth={2.25} /> : i + 1}
              </span>
              <span
                className={cn(
                  'text-caption-strong',
                  isActive ? 'text-primary-900' : 'text-text-muted',
                )}
              >
                {step.label}
              </span>
            </li>
            {!isLast ? (
              <div
                aria-hidden="true"
                className={cn('h-px flex-1', isDone ? 'bg-primary-700' : 'bg-border')}
              />
            ) : null}
          </Fragment>
        );
      })}
    </ol>
  );
}
