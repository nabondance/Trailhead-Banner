import { useCallback, useEffect, useRef, useState } from 'react';
import { MAX_USERNAME_LENGTH, validateUsernameWithApi } from '@/utils/usernameValidation';

const PARALLEL_CHECKS = 4;

const stateOf = ({ state, unavailable }) => (unavailable ? 'unchecked' : state);
// Statuses of /api/banner/company; the others (timeout, rate limit) say nothing about the username
const FAILED_STATES = { private: 'private', not_found: 'invalid' };

const isTooLong = (username) => username.length > MAX_USERNAME_LENGTH;
/** The usernames to ask for: one that is too long stays in the list as invalid, but the API would drop it unreported. */
export const usernamesOf = (team) => team.map((m) => m.username).filter((username) => !isTooLong(username));

/**
 * The company team: [{ username, state }], state being 'checking', 'ok', 'private', 'invalid' or 'unchecked'.
 * Usernames are checked as they are added, a few at a time. A long list goes past the limit of checks per minute:
 * the rest stays 'unchecked' until the banner is generated (see `settle`).
 */
export default function useTeam() {
  const [team, setTeam] = useState([]);
  const current = useRef(team);
  const queue = useRef([]);
  const running = useRef(0);

  const update = useCallback((next) => {
    current.current = next(current.current);
    setTeam(current.current);
  }, []);

  useEffect(
    () => () => {
      queue.current = [];
    },
    []
  );

  const check = async () => {
    if (running.current >= PARALLEL_CHECKS) return;
    running.current++;
    while (queue.current.length > 0) {
      const username = queue.current.shift();
      const verdict = await validateUsernameWithApi(username.toLowerCase());
      const settled = new Map([[username, stateOf(verdict)]]);
      if (verdict.unavailable) queue.current.splice(0).forEach((u) => settled.set(u, 'unchecked'));
      update((members) =>
        members.map((m) =>
          m.state === 'checking' && settled.has(m.username) ? { ...m, state: settled.get(m.username) } : m
        )
      );
    }
    running.current--;
  };

  // Trailhead usernames are case-insensitive, so "Jane" and "jane" are one person
  const add = (usernames) => {
    const known = new Set(current.current.map((m) => m.username.toLowerCase()));
    const added = usernames.filter((u) => {
      const key = u.toLowerCase();
      if (known.has(key)) return false;
      known.add(key);
      return true;
    });
    if (added.length > 0) {
      update((members) => [
        ...members,
        ...added.map((username) => ({ username, state: isTooLong(username) ? 'invalid' : 'checking' })),
      ]);
      queue.current.push(...added.filter((username) => !isTooLong(username)));
      for (let i = 0; i < Math.min(PARALLEL_CHECKS, added.length); i++) check();
    }
    return usernamesOf(current.current);
  };

  const remove = (username) => {
    queue.current = queue.current.filter((u) => u !== username);
    update((members) => members.filter((m) => m.username !== username));
  };

  // What the generation found out, for the usernames it was given
  const settle = (usernames, failedUsers) => {
    const failed = new Map(failedUsers.map((f) => [f.username.toLowerCase(), FAILED_STATES[f.status] ?? 'unchecked']));
    const asked = new Set(usernames);
    queue.current = queue.current.filter((u) => !asked.has(u));
    update((members) =>
      members.map((m) => (asked.has(m.username) ? { ...m, state: failed.get(m.username.toLowerCase()) ?? 'ok' } : m))
    );
  };

  return { team, add, remove, settle };
}
