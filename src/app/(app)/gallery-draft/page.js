import localFont from 'next/font/local';
import GalleryDraft from './GalleryDraft';
import '../home-draft/palettes.css';

const anta = localFont({ src: '../../../../public/assets/fonts/Anta.woff2', display: 'swap' });

export const metadata = { title: 'Gallery draft', robots: { index: false } };

export default async function Page() {
  let stars = null;
  try {
    const res = await fetch('https://api.github.com/repos/nabondance/trailhead-banner', { next: { revalidate: 3600 } });
    stars = (await res.json()).stargazers_count ?? null;
  } catch {}
  return <GalleryDraft brandFont={anta.className} stars={stars} />;
}
