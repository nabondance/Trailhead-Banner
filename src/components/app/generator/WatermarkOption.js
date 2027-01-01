import { useId } from 'react';
import Link from 'next/link';
import { Lock } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { SPONSORS_URL } from '@/utils/account/repo';
import { LINK, Row, SwitchRow } from './controls';

const LABEL = 'Remove the watermark';
const REASON_LINK = `rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring max-sm:py-[15px] ${LINK}`;

const MISSING = {
  sponsor: (
    <>
      For{' '}
      <a href={SPONSORS_URL} target='_blank' rel='noopener noreferrer' className={REASON_LINK}>
        sponsors
      </a>
      . Already one?{' '}
      <Link href='/account/settings' className={REASON_LINK}>
        Check in Settings
      </Link>
    </>
  ),
  verify: (
    <Link href='/account/trailhead' className={REASON_LINK}>
      Verify your Trailhead profile
    </Link>
  ),
};

/** `perk`: see watermarkPerk. Locked and off, with what is missing, until it is 'ready'. */
export default function WatermarkOption({ perk, options, set }) {
  const id = useId();
  if (perk === 'ready') {
    return (
      <SwitchRow
        label={LABEL}
        info='"thb.nabondance.me", in the bottom right corner. It stays on a banner made for someone else'
        checked={!options.displayWatermark}
        onChange={(v) => set({ displayWatermark: !v })}
      />
    );
  }
  return (
    <div className='max-sm:pb-2'>
      <Row htmlFor={id} label={LABEL}>
        <span className='flex items-center gap-2'>
          <Lock aria-hidden='true' className='size-3.5 text-muted-foreground' />
          <Switch id={id} checked={false} disabled aria-describedby={`${id}-missing`} />
        </span>
      </Row>
      <p id={`${id}-missing`} className='text-xs text-muted-foreground'>
        {MISSING[perk]}
      </p>
    </div>
  );
}
