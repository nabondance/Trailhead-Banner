import { SIDE_TILES } from '@/components/app/sideDotsTile';

// Drawn once per deploy
export const dynamic = 'force-static';
export const dynamicParams = false;

export const generateStaticParams = () => Object.keys(SIDE_TILES).map((file) => ({ file }));

export async function GET(request, { params }) {
  const { file } = await params;
  return new Response(SIDE_TILES[file](), {
    headers: {
      'Content-Type': 'image/svg+xml',
      'Cache-Control': 'public, max-age=86400, stale-while-revalidate=604800',
    },
  });
}
