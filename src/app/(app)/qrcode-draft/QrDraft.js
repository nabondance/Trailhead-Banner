'use client';

import Image from 'next/image';
import { Download, Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Shell from '../home-draft/Shell';

export default function QrDraft({ brandFont, stars }) {
  return (
    <Shell brandFont={brandFont} stars={stars} content={640}>
      <main className='mx-auto w-full max-w-md px-4 pt-14 text-center'>
        <div className='rounded-3xl border bg-card p-8 shadow-sm'>
          <Image
            src='/assets/logos/trailhead-banner-logo.svg'
            alt=''
            width={56}
            height={56}
            className='mx-auto drop-shadow-[0_0_8px_var(--brand)]'
          />
          <p className={`${brandFont} mt-3 text-2xl`}>Trailhead Banner</p>
          <p className='mt-1 text-muted-foreground'>Scan to make your LinkedIn banner</p>
          <div className='mx-auto mt-6 w-64 rounded-2xl bg-white p-3'>
            <Image
              src='/assets/logos/thb-qr-code.png'
              alt='QR code to thb.nabondance.me'
              width={300}
              height={300}
              priority
            />
          </div>
          <p className='mt-4 font-mono text-sm'>thb.nabondance.me</p>
        </div>
        <div className='mt-6 flex justify-center gap-2'>
          <Button variant='outline' nativeButton={false} render={<a href='/assets/logos/thb-qr-code.svg' download />}>
            <Download /> SVG
          </Button>
          <Button variant='outline' nativeButton={false} render={<a href='/assets/logos/thb-qr-code.png' download />}>
            <Download /> PNG
          </Button>
          <Button variant='outline' onClick={() => window.print()}>
            <Printer /> Print
          </Button>
        </div>
      </main>
    </Shell>
  );
}
