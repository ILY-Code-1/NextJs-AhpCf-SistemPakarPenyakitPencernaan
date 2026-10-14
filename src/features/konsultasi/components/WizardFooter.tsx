'use client';

import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export interface WizardFooterProps {
  readonly onBack?: () => void;
  readonly onNext?: () => void;
  readonly backLabel?: string;
  readonly nextLabel?: string;
  readonly nextDisabled?: boolean;
  readonly showBack?: boolean;
  readonly nextTone?: 'primary' | 'danger';
}

export function WizardFooter({
  onBack,
  onNext,
  backLabel = 'Kembali',
  nextLabel = 'Lanjut',
  nextDisabled = false,
  showBack = true,
  nextTone = 'primary',
}: WizardFooterProps) {
  return (
    <div className="mt-6 flex items-center justify-between gap-3 border-t border-border pt-6">
      {showBack ? (
        <Button variant="outlined" onClick={onBack} leftIcon={<ArrowLeft className="h-4 w-4" />}>
          {backLabel}
        </Button>
      ) : (
        <span />
      )}
      <Button
        variant={nextTone === 'danger' ? 'danger' : 'primary'}
        onClick={onNext}
        disabled={nextDisabled}
        rightIcon={<ArrowRight className="h-4 w-4" />}
      >
        {nextLabel}
      </Button>
    </div>
  );
}
