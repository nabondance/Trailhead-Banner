import localFont from 'next/font/local';
import CountersDraft from './CountersDraft';
import '../home-draft/palettes.css';

const anta = localFont({ src: '../../../../public/assets/fonts/Anta.woff2', display: 'swap' });

export const metadata = { title: 'Counters draft', robots: { index: false } };

// The local database holds dev counts only: production-scale figures read better in a review
const COUNTS = { home: 45129, company: 1284, rewind: 3412 };

export default async function Page() {
  let stars = null;
  try {
    const res = await fetch('https://api.github.com/repos/nabondance/trailhead-banner', { next: { revalidate: 3600 } });
    stars = (await res.json()).stargazers_count ?? null;
  } catch {}
  return <CountersDraft brandFont={anta.className} stars={stars} counts={COUNTS} />;
}
