'use client';

import { ArrowLeft, BookOpen, Images } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Shell from '../home-draft/Shell';

export default function NotFoundDraft({ brandFont, stars }) {
  return (
    <Shell brandFont={brandFont} stars={stars} content={640}>
      <main className='mx-auto flex w-full max-w-xl flex-col items-center px-4 pt-24 text-center'>
        <p className={`${brandFont} text-8xl text-brand sm:text-9xl`}>404</p>
        <h1 className={`${brandFont} mt-4 text-3xl`}>This trail doesn&apos;t exist</h1>
        <p className='mt-3 text-muted-foreground'>
          The page you are looking for moved or never existed. Your banner is one click away, though.
        </p>
        <div className='mt-8 flex flex-wrap justify-center gap-3'>
          <Button size='lg' className='h-11 px-6 font-semibold' nativeButton={false} render={<a href='/home-draft' />}>
            <ArrowLeft /> Make a banner
          </Button>
          <Button
            variant='outline'
            size='lg'
            className='h-11'
            nativeButton={false}
            render={<a href='/gallery-draft' />}
          >
            <Images /> Gallery
          </Button>
          <Button variant='ghost' size='lg' className='h-11' nativeButton={false} render={<a href='/howto-draft' />}>
            <BookOpen /> How-To
          </Button>
        </div>
      </main>
    </Shell>
  );
}
