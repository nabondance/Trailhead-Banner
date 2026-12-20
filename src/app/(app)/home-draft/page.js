import localFont from 'next/font/local';
import { Geist, IBM_Plex_Sans, Inter } from 'next/font/google';
import HomeDraft from './HomeDraft';
import './palettes.css';
import { getBannerCount, formatBannerCount } from '@/utils/bannerCountUtils';

const anta = localFont({ src: '../../../../public/assets/fonts/Anta.woff2', display: 'swap' });
const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const geist = Geist({ subsets: ['latin'], variable: '--font-geist' });
const plex = IBM_Plex_Sans({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--font-plex' });

export const metadata = { title: 'Home draft', robots: { index: false } };

async function getStars() {
  try {
    const res = await fetch('https://api.github.com/repos/nabondance/trailhead-banner', { next: { revalidate: 3600 } });
    return (await res.json()).stargazers_count ?? null;
  } catch {
    return null;
  }
}

export default async function Page() {
  const [count, stars] = await Promise.all([getBannerCount(), getStars()]);
  return (
    <HomeDraft
      count={formatBannerCount(count)}
      stars={stars}
      brandFont={anta.className}
      fontVars={`${inter.variable} ${geist.variable} ${plex.variable}`}
    />
  );
}
