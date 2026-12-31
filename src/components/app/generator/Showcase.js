import Link from 'next/link';
import examplesFile from '@/data/examples.json';
import galleryPreviews from '@/data/galleryPreviews.json';
import { getShowcasedMembers } from '@/utils/showcasedBanners';
import BannerStrip from './BannerStrip';

const EXAMPLES = examplesFile.examples.map(({ id, description }) => {
  const src = `/assets/examples/${id}.webp`;
  return { src, alt: `Example banner: ${description}`, preview: galleryPreviews[src] };
});

/** This week's banners of the members who agreed to it, or the gallery examples while there are too few of them. */
export default async function Showcase() {
  const members = await getShowcasedMembers();
  if (members.length > 0) {
    return (
      <BannerStrip
        banners={members.map(({ username, src }) => ({ username, src, alt: `LinkedIn banner of ${username}` }))}
      >
        Banners of the week
      </BannerStrip>
    );
  }
  return (
    <BannerStrip banners={EXAMPLES}>
      <Link
        href='/gallery'
        className='relative rounded-sm underline decoration-primary underline-offset-4 outline-none after:absolute after:inset-x-0 after:-inset-y-2 focus-visible:ring-2 focus-visible:ring-ring'
      >
        Example banners
      </Link>
    </BannerStrip>
  );
}
