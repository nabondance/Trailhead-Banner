/** How a refusal to remove the watermark starts, in the warnings of a banner. */
export const WATERMARK_STAYS = 'The watermark stays:';

/**
 * Whether an account can have its own banner without the watermark: 'ready', or what is missing ('sponsor', 'verify').
 * For the pages only: the server decides again for each banner (see readWatermarkAccess).
 * @param {{ sponsor: Object|null, verified: boolean }} profile from getProfile
 */
export const watermarkPerk = ({ sponsor, verified }) => (!sponsor ? 'sponsor' : verified ? 'ready' : 'verify');
