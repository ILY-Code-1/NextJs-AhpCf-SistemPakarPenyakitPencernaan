'use client';

import { Info } from 'lucide-react';
import { Card } from '@/components/ui/Card';

export interface DisclaimerCardProps {
  readonly text: string;
}

export function DisclaimerCard({ text }: DisclaimerCardProps) {
  return (
    <Card padding="md" className="border-primary-300 bg-primary-50">
      <div className="flex items-start gap-3">
        <Info className="h-5 w-5 shrink-0 text-primary-700" aria-hidden="true" />
        <div className="flex flex-col gap-1">
          <p className="text-body-strong text-primary-900">Bukan diagnosis medis</p>
          <p className="text-base leading-6 text-primary-900">{text}</p>
        </div>
      </div>
    </Card>
  );
}
