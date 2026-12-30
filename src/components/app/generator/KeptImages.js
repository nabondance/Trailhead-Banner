import { useState } from 'react';
import Image from 'next/image';
import { cn } from 'cn';
import { Trash2, Upload } from 'lucide-react';
import GitHubCheck from '@/components/app/account/GitHubCheck';
import { ConnectButton } from '@/components/app/ProviderButtons';
import { Button, buttonVariants } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Spinner } from '@/components/ui/spinner';
import { REPO_URL } from '@/utils/account/repo';
import { STARRED_LIMIT } from '@/utils/account/keptBackgroundLimit';
import { FileInput, LINK } from './controls';
import { keptBackgroundSrc } from './keptBackgroundImage';

function KeptImage({ image, name, used, size, onUse, onReplace, onDelete }) {
  const [deleting, setDeleting] = useState(false);
  const remove = async () => {
    setDeleting(true);
    await onDelete();
    setDeleting(false);
  };
  return (
    <li className='space-y-1.5'>
      <button
        type='button'
        aria-pressed={used}
        onClick={onUse}
        className={`relative block w-full rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring max-sm:after:absolute max-sm:after:inset-x-0 max-sm:after:-inset-y-[5px] ${
          used ? 'ring-2 ring-primary ring-offset-2 ring-offset-background' : 'hover:opacity-80'
        }`}
      >
        <Image
          src={keptBackgroundSrc(image)}
          alt={name}
          width={size.width}
          height={size.height}
          unoptimized
          className='aspect-[4/1] w-full rounded-md bg-muted object-cover'
        />
      </button>
      <div className='flex gap-1.5'>
        <label
          className={cn(
            buttonVariants({ variant: 'outline' }),
            'min-w-0 flex-1 cursor-pointer focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 max-sm:h-11'
          )}
        >
          <Upload /> Replace<span className='sr-only'> {name}</span>
          <FileInput onFile={onReplace} />
        </label>
        <Popover>
          <PopoverTrigger
            render={<Button variant='outline' size='icon' aria-label={`Delete ${name}`} className='max-sm:size-11' />}
          >
            <Trash2 />
          </PopoverTrigger>
          <PopoverContent className='w-auto'>
            <Button
              variant='destructive'
              onClick={remove}
              aria-disabled={deleting || undefined}
              className='max-sm:h-11 max-sm:px-4'
            >
              {deleting && <Spinner aria-hidden='true' role={undefined} aria-label={undefined} />} Delete this image
            </Button>
          </PopoverContent>
        </Popover>
      </div>
    </li>
  );
}

/** How to keep more images, once the account is full. */
function MoreRoom({ githubLinked }) {
  const repository = (
    <a href={REPO_URL} target='_blank' rel='noopener noreferrer' className={LINK}>
      Star the project on GitHub
    </a>
  );
  return (
    <div className='flex flex-wrap items-center gap-x-3 gap-y-2 text-sm'>
      <p className='min-w-48 flex-1'>
        {repository} {githubLinked ? '' : 'and connect your GitHub account '}to keep {STARRED_LIMIT} images.
      </p>
      {githubLinked ? (
        <GitHubCheck kind='star' />
      ) : (
        <ConnectButton provider='github' name='GitHub' label='Connect GitHub' />
      )}
    </div>
  );
}

/** The background images kept in the account. `kept` comes from KeptBackgroundsContext, `usedId` is the one on the banner. */
export default function KeptImages({ ref, kept, usedId, size, onUse, onReplace, onDelete }) {
  const { images, limit, githubLinked } = kept;
  if (!images) return <p className='text-sm text-muted-foreground'>Your images couldn&apos;t be loaded.</p>;
  return (
    <section ref={ref} aria-label='Your images' className='scroll-mb-40 space-y-3'>
      <div className='flex items-baseline justify-between gap-3 text-sm'>
        <h3 className='font-medium'>Your images</h3>
        <span className='text-xs text-muted-foreground tabular-nums'>
          {images.length} of {limit}
        </span>
      </div>
      {images.length > 0 && (
        <ul className='grid grid-cols-2 gap-3 sm:grid-cols-3'>
          {images.map((image, i) => (
            <KeptImage
              key={image.id}
              image={image}
              name={`image ${i + 1}`}
              used={image.id === usedId}
              size={size}
              onUse={() => onUse(image.id)}
              onReplace={(file) => onReplace(file, image.id)}
              onDelete={() => onDelete(image.id)}
            />
          ))}
        </ul>
      )}
      {images.length >= limit && limit < STARRED_LIMIT && <MoreRoom githubLinked={githubLinked} />}
    </section>
  );
}
