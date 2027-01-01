'use client';

import { Suspense, use, useContext, useRef, useState } from 'react';
import Image from 'next/image';
import { Building2, MoveRight, UserRound } from 'lucide-react';
import { LINKEDIN_PLACEMENTS } from '@/banner/linkedInPlacements';
import { Button } from '@/components/ui/button';
import { Seg, SwitchRow } from './controls';
import { LinkedInPhotoContext } from './LinkedInPhotoContext';

const PLACES = [
  { value: 'desktop', label: 'Desktop' },
  { value: 'phone', label: 'Phone' },
];
const percent = (fraction) => `${fraction * 100}%`;

function Picture({ src, className }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return null;
  return (
    <Image
      src={src}
      alt=''
      fill
      unoptimized
      referrerPolicy='no-referrer'
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

function ProfilePhoto() {
  const promise = useContext(LinkedInPhotoContext);
  const photo = promise && use(promise);
  // Google gives a 96px photo, too small here
  return <Picture src={photo?.replace(/=s96-c$/, '=s400-c')} className='bg-muted object-cover' />;
}

/**
 * The photo as LinkedIn draws it over a banner of this `size`, to put in the banner's wrapper: it is never part of the
 * image, and lets clicks and long presses through to it. `logo` is set on the company page only (see BannerWorkspace).
 * What hangs below the banner is cut off, unless `className` makes room for it.
 */
export function LinkedInPhoto({ place, size, logo, className = '' }) {
  const company = logo !== undefined;
  const { left, top, size: width, border, radius } = LINKEDIN_PLACEMENTS[company ? 'company' : 'standard'][place];
  const Silhouette = company ? Building2 : UserRound;
  return (
    <div aria-hidden='true' className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      <div className='absolute inset-x-0 top-0' style={{ aspectRatio: `${size.width} / ${size.height}` }}>
        <div
          className='absolute aspect-square bg-card'
          style={{ left: percent(left), top: percent(top), width: percent(width), borderRadius: percent(radius) }}
        >
          <div
            className='absolute flex items-center justify-center overflow-hidden bg-muted text-muted-foreground'
            style={{ inset: percent(border), borderRadius: percent((radius - border) / (1 - 2 * border)) }}
          >
            <Silhouette className='size-3/5' strokeWidth={1.5} />
            {company ? (
              <Picture key={logo} src={logo} className='bg-white object-contain' />
            ) : (
              <Suspense>
                <ProfilePhoto />
              </Suspense>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * `value` is null while the photo is hidden, else 'desktop' or 'phone'. `onClear` is set while the photo covers
 * certifications that can be moved.
 */
export function LinkedInPhotoToggle({ value, onChange, company, onClear, className }) {
  const row = useRef(null);
  return (
    // From `sm` the choice opens on the left of the switch, which stays under the pointer. The margin is for the photo
    <div
      ref={row}
      className={`flex min-h-9 flex-wrap items-center justify-between gap-x-3 gap-y-2 sm:ml-[31%] sm:flex-row-reverse sm:justify-start ${className}`}
    >
      <SwitchRow
        label={company ? 'Show page logo' : 'Show LinkedIn photo'}
        checked={value !== null}
        onChange={(on) => onChange(on ? 'desktop' : null)}
      />
      {value && (
        <Seg label={company ? 'Logo position' : 'Photo position'} value={value} onChange={onChange} options={PLACES} />
      )}
      {onClear && (
        <Button
          variant='outline'
          onClick={() => {
            // The button goes away: the focus stays in its row
            row.current.querySelector('[role="switch"]').focus({ preventScroll: true });
            onClear();
          }}
          className='max-sm:h-11 max-sm:w-full'
        >
          <MoveRight /> Move certifications clear of it
        </Button>
      )}
    </div>
  );
}
