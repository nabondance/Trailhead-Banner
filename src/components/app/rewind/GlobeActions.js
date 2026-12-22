'use client';

import { Check, Download, Film, Link2, Share2 } from 'lucide-react';

function Action({ icon: Icon, children, ...props }) {
  return (
    <button
      type='button'
      className='flex h-10 min-w-28 items-center justify-center gap-2 px-4 text-sm outline-none first:rounded-l-lg last:rounded-r-lg hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset disabled:pointer-events-none disabled:opacity-50 max-sm:h-11 max-sm:min-w-0 max-sm:flex-1 max-sm:px-2'
      {...props}
    >
      <Icon className='size-4 shrink-0' /> {children}
    </button>
  );
}

/**
 * Image, Video and Link under the globe. Phones share the image through the share sheet (which can also save
 * it), computers download it. `busy` is the export in progress: '', 'image', 'share' or 'video'.
 */
export default function GlobeActions({ busy, ready, share, video, linkCopied, onShare, onImage, onVideo, onLink }) {
  const disabled = !!busy || !ready;
  return (
    <div className='mt-6 inline-flex divide-x rounded-lg border bg-card max-sm:mt-4 max-sm:flex'>
      {share ? (
        <Action icon={Share2} onClick={onShare} disabled={disabled}>
          {busy === 'share' ? 'Preparing…' : 'Share'}
        </Action>
      ) : (
        <Action icon={Download} onClick={onImage} disabled={disabled}>
          {busy === 'image' ? 'Saving…' : 'Image'}
        </Action>
      )}
      {video && (
        <Action icon={Film} onClick={onVideo} disabled={disabled}>
          {busy === 'video' ? 'Recording…' : 'Video'}
        </Action>
      )}
      <Action icon={linkCopied ? Check : Link2} onClick={onLink}>
        {linkCopied ? 'Copied' : 'Link'}
      </Action>
    </div>
  );
}
