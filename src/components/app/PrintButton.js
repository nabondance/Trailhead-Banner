'use client';

import { Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function PrintButton({ className }) {
  return (
    <Button variant='outline' className={className} onClick={() => window.print()}>
      <Printer /> Print
    </Button>
  );
}
