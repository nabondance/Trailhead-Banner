import AccountHeader from '@/components/app/account/AccountHeader';
import FreshVisit from '@/components/app/FreshVisit';
import FavoriteBackgrounds from '@/components/app/account/FavoriteBackgrounds';
import Panel from '@/components/app/account/Panel';
import banners from '@/data/banners.json';
import { requireUser } from '@/utils/auth/currentUser';
import { getProfile } from '@/utils/account/profile';
import { pageMetadata } from '@/utils/seoUtils';

export const metadata = pageMetadata({
  title: 'Favorite backgrounds | Trailhead Banner',
  description: 'The banner backgrounds you kept in your Trailhead Banner account.',
  path: '/account/favorites',
  noindex: true,
});

export const instant = false;

export default async function FavoritesPage() {
  const user = await requireUser('/account/favorites');
  const favorites = (await getProfile(user.id))?.favorites;
  return (
    <FreshVisit>
      <AccountHeader title='Favorites' />
      {favorites ? (
        <FavoriteBackgrounds backgrounds={favorites.map((src) => banners.find((b) => b.src === src))} />
      ) : (
        <Panel title='Favorites unavailable'>
          <p className='text-sm text-muted-foreground'>They could not be loaded. Please try again in a few minutes.</p>
        </Panel>
      )}
    </FreshVisit>
  );
}
