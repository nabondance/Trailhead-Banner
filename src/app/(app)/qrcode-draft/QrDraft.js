'use client';

import Image from 'next/image';
import { ArrowLeft, Download, Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';

// Event mode: shown on a booth screen or a phone, so no site header or footer.
// The QR grows with the screen; printing keeps only the card, large on the page.
export default function QrDraft({ brandFont }) {
  return (
    <div className='flex min-h-svh flex-col bg-background print:min-h-0 print:bg-white'>
      <a
        href='/home-draft'
        className='flex w-fit items-center gap-1.5 px-5 pt-4 text-sm max-sm:min-h-11 max-sm:pt-2 text-muted-foreground hover:text-foreground print:hidden'
      >
        <ArrowLeft className='size-4' /> Trailhead Banner
      </a>
      <main className='flex flex-1 flex-col items-center justify-center px-4 py-6 text-center print:py-0'>
        <div className='rounded-3xl border bg-card px-8 py-6 shadow-sm print:border-0 print:bg-white print:text-black print:shadow-none'>
          <Image
            src='/assets/logos/trailhead-banner-logo.svg'
            alt=''
            width={56}
            height={56}
            className='mx-auto drop-shadow-[0_0_8px_var(--brand)] print:size-20'
          />
          <p className={`${brandFont} mt-2 text-2xl sm:text-3xl print:text-4xl`}>Trailhead Banner</p>
          <p className='mt-1 text-muted-foreground print:text-xl print:text-neutral-600'>
            Scan to make your LinkedIn banner
          </p>
          <div className='mx-auto mt-5 w-[min(58svh,80vw,640px)] rounded-2xl bg-white p-3 print:w-[14cm]'>
            <Image
              src='/assets/logos/thb-qr-code.png'
              alt='QR code to thb.nabondance.me'
              width={640}
              height={640}
              className='w-full'
              priority
            />
          </div>
          <p className='mt-3 font-mono text-sm sm:text-base print:text-xl'>thb.nabondance.me</p>
        </div>
        <div className='mt-5 flex justify-center gap-2 print:hidden'>
          <Button
            variant='outline'
            className='max-sm:h-11 max-sm:px-4'
            nativeButton={false}
            render={<a href='/assets/logos/thb-qr-code.svg' download />}
          >
            <Download /> SVG
          </Button>
          <Button
            variant='outline'
            className='max-sm:h-11 max-sm:px-4'
            nativeButton={false}
            render={<a href='/assets/logos/thb-qr-code.png' download />}
          >
            <Download /> PNG
          </Button>
          <Button variant='outline' className='max-sm:h-11 max-sm:px-4' onClick={() => window.print()}>
            <Printer /> Print
          </Button>
        </div>
      </main>
    </div>
  );
}
