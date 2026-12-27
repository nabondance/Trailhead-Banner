'use client';

import { useEffect, useState } from 'react';
import { AlertTriangle, Sparkles, X } from 'lucide-react';
import useLateModule from '@/components/app/useLateModule';
import { APP_ENV } from '@/utils/envUtils';
import { LINK } from './controls';

// The Supabase client is heavy and nothing here shows at first paint: it loads after the page
const loadSupabase = () => import('@/utils/supabaseBrowserClient');

const isAlert = ({ type }) => type === 'warning' || type === 'error';
const displayOf = (announcement) => announcement.display || (isAlert(announcement) ? 'bar' : 'chip');

function useAnnouncements() {
  const [announcements, setAnnouncements] = useState([]);
  const [client] = useLateModule(loadSupabase);
  const supabase = client?.supabaseBrowser;
  useEffect(() => {
    if (!supabase) return;
    const load = async () => {
      const { data, error } = await supabase
        .from('announcement')
        .select('*')
        .eq('is_active', true)
        .eq('environment', APP_ENV)
        .order('created_at', { ascending: false });
      if (error) console.error('Error fetching announcements:', error);
      else setAnnouncements(data);
    };
    load();
    const channel = supabase
      .channel('realtime:announcement')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'announcement' }, load)
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase]);
  return announcements;
}

// The text can hold line breaks and markdown links: [text](url)
function Line({ text }) {
  return text.split(/(\[[^\]]+\]\([^)]+\))/g).map((part, i) => {
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (!link) return part;
    const external = /^https?:/.test(link[2]) ? { target: '_blank', rel: 'noopener noreferrer' } : {};
    return (
      <a key={i} href={link[2]} {...external} className={LINK}>
        {link[1]}
      </a>
    );
  });
}

const Lines = ({ lines }) =>
  lines.map((line, i) => (
    <span key={i} className='block'>
      <Line text={line} />
    </span>
  ));

const Dismiss = ({ onClick }) => (
  <button
    type='button'
    aria-label='Dismiss'
    onClick={onClick}
    className='relative shrink-0 rounded-sm text-muted-foreground outline-none after:absolute after:-inset-3.5 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring'
  >
    <X className='size-4' />
  </button>
);

export function Bar({ alert, children, onDismiss }) {
  const Icon = alert ? AlertTriangle : Sparkles;
  return (
    <div
      className={`border-b text-sm ${alert ? 'border-warning/30 bg-warning/15' : 'border-primary/25 bg-primary/10'}`}
    >
      <div className='mx-auto flex max-w-5xl items-center gap-3 px-4 py-2'>
        <Icon className={`size-4 shrink-0 ${alert ? 'text-warning' : 'text-primary'}`} />
        <p className='flex-1'>{children}</p>
        {onDismiss && <Dismiss onClick={onDismiss} />}
      </div>
    </div>
  );
}

function Chip({ announcement, onDismiss }) {
  const alert = isAlert(announcement);
  return (
    <div className='mx-auto flex w-fit max-w-full items-center gap-2 rounded-2xl border bg-card py-1 pr-3 pl-1 text-left text-sm shadow-xs'>
      <span
        className={`flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${alert ? 'bg-warning/15' : 'bg-highlight/15'}`}
      >
        {alert && <AlertTriangle className='size-3 text-warning' />}
        {alert ? 'Heads up' : 'New'}
      </span>
      <span>
        <Line text={announcement.text.replaceAll('\n', ' ')} />
      </span>
      <Dismiss onClick={onDismiss} />
    </div>
  );
}

function Card({ announcement, onDismiss }) {
  const alert = isAlert(announcement);
  const Icon = alert ? AlertTriangle : Sparkles;
  const [title, ...lines] = announcement.text.split('\n');
  return (
    <div
      className={`mx-auto flex max-w-xl gap-3 rounded-lg border p-4 text-left text-sm ${alert ? 'border-warning/40 bg-warning/5' : 'border-primary/40 bg-primary/5'}`}
    >
      <Icon className={`mt-0.5 size-5 shrink-0 ${alert ? 'text-warning' : 'text-primary'}`} />
      <div className='min-w-0 flex-1 space-y-1'>
        <p className='font-medium'>
          <Line text={title} />
        </p>
        <p className='text-muted-foreground'>
          <Lines lines={lines} />
        </p>
      </div>
      <Dismiss onClick={onDismiss} />
    </div>
  );
}

/**
 * The active rows of the `announcement` table: bars under the header, chips and cards above the title.
 * The nullable `display` column picks one; without it, a chip for good news and a bar for warnings and errors.
 */
export default function Announcements() {
  const [dismissed, setDismissed] = useState([]);
  const visible = useAnnouncements().filter(({ id, text }) => text && !dismissed.includes(id));
  const bars = visible.filter((a) => displayOf(a) === 'bar');
  const others = visible.filter((a) => displayOf(a) !== 'bar');
  const dismiss = (id) => () => setDismissed((ids) => [...ids, id]);
  return (
    <>
      {bars.map((a) => (
        <Bar key={a.id} alert={isAlert(a)} onDismiss={dismiss(a.id)}>
          <Lines lines={a.text.split('\n')} />
        </Bar>
      ))}
      {others.length > 0 && (
        // From `sm`, one chip fits in the space above the title: it arrives after the page and must not push the form
        <div className='mx-auto max-w-3xl space-y-2 px-4 pt-6 sm:-mb-14'>
          {others.map((a) =>
            displayOf(a) === 'card' ? (
              <Card key={a.id} announcement={a} onDismiss={dismiss(a.id)} />
            ) : (
              <Chip key={a.id} announcement={a} onDismiss={dismiss(a.id)} />
            )
          )}
        </div>
      )}
    </>
  );
}
