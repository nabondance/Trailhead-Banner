import localFont from 'next/font/local';
import DraftsHub from './DraftsHub';
import '../home-draft/palettes.css';

const anta = localFont({ src: '../../../../public/assets/fonts/Anta.woff2', display: 'swap' });

export const metadata = { title: 'Redesign drafts', robots: { index: false } };

export default async function Page() {
  let stars = null;
  try {
    const res = await fetch('https://api.github.com/repos/nabondance/trailhead-banner', { next: { revalidate: 3600 } });
    stars = (await res.json()).stargazers_count ?? null;
  } catch {}
  return <DraftsHub brandFont={anta.className} stars={stars} />;
}
