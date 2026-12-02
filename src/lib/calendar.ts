// Calendar rules from the spec, kept as plain functions so they're easy to test.
import type { Certainty, Trip } from '../types';
import { CERTAINTY_RANK } from '../constants';
import { rangeCovers, rangeInMonth, type YM } from './dates';

export interface DayInfo {
  /** Number of distinct friends travelling that day. */
  friendCount: number;
  /** Ring for the user's own trip that day: the most certain one wins. */
  ring: Certainty | null;
}

/** Most certain of the user's trips covering this day, or null. */
export function ringFor(day: string, myTrips: Trip[]): Certainty | null {
  let best: Certainty | null = null;
  for (const t of myTrips) {
    if (rangeCovers(t.startDate, t.endDate, day) && (!best || CERTAINTY_RANK[t.certainty] > CERTAINTY_RANK[best])) {
      best = t.certainty;
    }
  }
  return best;
}

export function friendsOn(day: string, friendTrips: Trip[]): number {
  const people = new Set<string>();
  for (const t of friendTrips) if (rangeCovers(t.startDate, t.endDate, day)) people.add(t.userId);
  return people.size;
}

export function dayInfo(day: string, myTrips: Trip[], friendTrips: Trip[]): DayInfo {
  return { friendCount: friendsOn(day, friendTrips), ring: ringFor(day, myTrips) };
}

/** Badge text: 1…9, then 9+. */
export function countLabel(n: number): string {
  return n > 9 ? '9+' : String(n);
}

export const inMonth = (ym: YM) => (t: Trip) => rangeInMonth(t.startDate, t.endDate, ym);

/**
 * "Overlapping" tab: friend trips going to the same COUNTRY as one of my trips
 * this month (country match, not date overlap). Both must touch the month.
 */
export function overlappingFriendTrips(ym: YM, myTrips: Trip[], friendTrips: Trip[]): Trip[] {
  const myCountries = new Set(myTrips.filter(inMonth(ym)).map((t) => t.country.toLowerCase()));
  return friendTrips.filter((t) => inMonth(ym)(t) && myCountries.has(t.country.toLowerCase()));
}

export type DestinationQuery = { kind: 'country'; country: string } | { kind: 'city'; city: string; country: string };

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/**
 * "By destination" tab.
 * - Country search: every friend trip anywhere in that country.
 * - City search: only that city on the calendar; friends elsewhere in the
 *   same country are returned separately as "nearby".
 */
export function destinationMatches(ym: YM, q: DestinationQuery, friendTrips: Trip[]): { matches: Trip[]; nearby: Trip[] } {
  const month = friendTrips.filter(inMonth(ym));
  if (q.kind === 'country') {
    return { matches: month.filter((t) => same(t.country, q.country)), nearby: [] };
  }
  return {
    matches: month.filter((t) => same(t.country, q.country) && same(t.city, q.city)),
    nearby: month.filter((t) => same(t.country, q.country) && !same(t.city, q.city)),
  };
}
