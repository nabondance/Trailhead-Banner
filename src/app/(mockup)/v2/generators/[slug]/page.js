import { V2Generator } from '@/mockup2/V2Generators';

export default async function Page({ params }) {
  const { slug } = await params;
  return <V2Generator id={slug} />;
}
