import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { REWIND_YEAR } from '@/utils/rewindPeriod';
import RewindFrame from './RewindFrame';
import RewindIntro from './RewindIntro';

/** /rewind outside the Rewind period. `nextYear` is the edition that opens next. */
export default function RewindClosed({ nextYear }) {
  return (
    <RewindFrame>
      <RewindIntro
        eyebrow='Trailhead Rewind'
        title={
          <>
            The snow is resting <span className='whitespace-nowrap'>until December.</span>
          </>
        }
        text={`Rewind ${nextYear} opens on December 1, with every certification and stamp you earn this year.`}
        caption={`Rewind ${REWIND_YEAR}`}
      >
        <Button
          size='lg'
          nativeButton={false}
          render={<Link href='/' />}
          className='mt-6 h-11 px-6 text-base font-semibold'
        >
          Make a LinkedIn banner
        </Button>
      </RewindIntro>
    </RewindFrame>
  );
}
