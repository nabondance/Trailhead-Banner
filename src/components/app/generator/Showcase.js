import examplesFile from '@/data/examples.json';
import galleryPreviews from '@/data/galleryPreviews.json';
import { getShowcasedMembers } from '@/utils/showcasedBanners';
import BannerStrip from './BannerStrip';

const EXAMPLES = examplesFile.examples.map(({ id, description }) => {
  const src = `/assets/examples/${id}.webp`;
  return { src, alt: `Example banner: ${description}`, preview: galleryPreviews[src] };
});

/** This week's banners of the members who agreed to it, followed by the gallery examples while there are too few of them. */
export default async function Showcase() {
  return <BannerStrip members={await getShowcasedMembers()} examples={EXAMPLES} />;
}
