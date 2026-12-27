import { buildLlmsTxt } from '../../content/llms';
import { getBannerCount, formatBannerCount } from '../../utils/bannerCountUtils';

export async function GET() {
  const formattedCount = formatBannerCount(await getBannerCount());
  return new Response(buildLlmsTxt({ formattedCount }), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
