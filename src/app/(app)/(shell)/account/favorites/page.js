import AccountHeader from '@/components/app/account/AccountHeader';
import FavoriteBackgrounds from '@/components/app/account/FavoriteBackgrounds';
import Panel from '@/components/app/account/Panel';
import banners from '@/data/banners.json';
import { requireUser } from '@/utils/auth/currentUser';
import { getProfile } from '@/utils/account/profile';

const title = 'Favorite backgrounds | Trailhead Banner';
const description = 'The banner backgrounds you kept in your Trailhead Banner account.';
const url = 'https://thb.nabondance.me/account/favorites';

export const metadata = {
  title,
  description,
  alternates: { canonical: url },
  robots: { index: false, follow: true },
  openGraph: {
    title,
    description,
    url,
    siteName: 'Trailhead Banner',
    type: 'website',
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'Trailhead Banner' }],
  },
  twitter: { card: 'summary_large_image', title, description, images: ['/og-image.png'] },
};

export default async function FavoritesPage() {
  const user = await requireUser('/account/favorites');
  const favorites = (await getProfile(user.id))?.favorites;
  return (
    <>
      <AccountHeader title='Favorites' />
      {favorites ? (
        <FavoriteBackgrounds backgrounds={favorites.map((src) => banners.find((b) => b.src === src))} />
      ) : (
        <Panel title='Favorites unavailable'>
          <p className='text-sm text-muted-foreground'>They could not be loaded. Please try again in a few minutes.</p>
        </Panel>
      )}
    </>
  );
}
