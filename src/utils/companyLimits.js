import { extractUsernameFromUrl, MAX_USERNAME_LENGTH } from './usernameValidation.js';

// Shared by the company form and its API routes: nothing server-only may be imported here

// Usernames per /api/banner/company-fetch call: the form fetches its list in chunks of this size,
// so Trailhead's rate limit is respected and progress can be shown
export const FETCH_CHUNK_SIZE = 25;
// Team size of a company banner (chunked flow)
export const MAX_COMPANY_USERS = 500;
// The direct flow fetches everything inside one /api/banner/company call
// (60s limit), so it only suits small teams: CI and API callers
export const MAX_DIRECT_USERS = 50;

/** Splits typed or pasted text into usernames; profile URLs are reduced to their username. */
export const splitUsernames = (text) =>
  text
    .split(/[\s,;|]+/)
    .filter(Boolean)
    .map(extractUsernameFromUrl)
    .filter((username) => username && username.length <= MAX_USERNAME_LENGTH);
