// Demo data: you + 5 friends (plus 2 people you don't follow yet).
// Trip dates are generated relative to today so the demo always has
// upcoming trips, overlaps and a multi-month trip to look at.
import type { AppData, Certainty, Trip } from '../types';
import { currentYM, isoOf, shiftYM } from '../lib/dates';

export const ME = 'me';

export function buildMockData(): AppData {
  const base = currentYM();
  /** ISO date `day` of the month `offset` months from now. */
  const d = (offset: number, day: number) => {
    const ym = shiftYM(base, offset);
    const last = new Date(ym.year, ym.month + 1, 0).getDate();
    return isoOf(ym.year, ym.month, Math.min(day, last));
  };
  const hoursAgo = (h: number) => new Date(Date.now() - h * 3600_000).toISOString();

  let n = 0;
  const trip = (
    userId: string, city: string, country: string,
    start: [number, number], end: [number, number],
    certainty: Certainty, note = '', postedHoursAgo = 24 * 7,
  ): Trip => ({
    id: `t${++n}`, userId, city, country,
    startDate: d(...start), endDate: d(...end),
    certainty, note: note || undefined, createdAt: hoursAgo(postedHoursAgo),
  });

  return {
    meId: ME,
    profiles: [
      { id: ME, name: 'Martina', initials: 'MA', location: 'Add your city', role: 'International student', avatarColor: '#534AB7', visited: ['IT', 'FR', 'ES', 'US', 'GB', 'DE'] },
      { id: 'mia', name: 'Mia Chen', initials: 'MC', location: 'London, UK', role: 'Master’s student', avatarColor: '#1D9E75', visited: ['CN', 'GB', 'FR', 'JP', 'TH', 'ID'] },
      { id: 'james', name: 'James Okafor', initials: 'JO', location: 'Berlin, Germany', role: 'Software engineer, expat', avatarColor: '#534AB7', visited: ['NG', 'DE', 'GB', 'US', 'JP', 'KR', 'NL'] },
      { id: 'aisha', name: 'Aisha Rahman', initials: 'AR', location: 'Lisbon, Portugal', role: 'PhD student', avatarColor: '#D85A30', visited: ['PK', 'PT', 'ES', 'MA', 'AE', 'TR'] },
      { id: 'tom', name: 'Tom Becker', initials: 'TB', location: 'Toronto, Canada', role: 'Exchange student', avatarColor: '#BA7517', visited: ['DE', 'CA', 'US', 'MX', 'ES'] },
      { id: 'sara', name: 'Sara Lindqvist', initials: 'SL', location: 'Singapore', role: 'Designer, expat', avatarColor: '#D4537E', visited: ['SE', 'SG', 'IS', 'PT', 'MX', 'VN', 'TH'] },
      { id: 'leo', name: 'Leo Moreau', initials: 'LM', location: 'Montreal, Canada', role: 'Exchange student', avatarColor: '#3F7CB8', visited: ['FR', 'CA', 'JP'] },
      { id: 'nina', name: 'Nina Rossi', initials: 'NR', location: 'Madrid, Spain', role: 'International student', avatarColor: '#7A8B3A', visited: ['IT', 'ES', 'PT', 'GR'] },
    ],
    trips: [
      // You
      trip(ME, 'Tokyo', 'Japan', [1, 8], [1, 18], 'confirmed', 'Flights booked! Ramen tour anyone?', 30),
      trip(ME, 'Barcelona', 'Spain', [1, 21], [1, 24], 'tentative', 'Maybe a long weekend after Japan', 20),
      trip(ME, 'Lisbon', 'Portugal', [3, 12], [3, 20], 'likely', '', 50),
      trip(ME, 'Mexico City', 'Mexico', [5, 3], [5, 10], 'tentative', '', 10),
      trip(ME, 'Paris', 'France', [-2, 4], [-2, 9], 'confirmed', '', 24 * 80),
      // Mia
      trip('mia', 'Kyoto', 'Japan', [1, 10], [1, 16], 'likely', 'Temples + matcha. Would love company!', 3),
      trip('mia', 'Bali', 'Indonesia', [4, 1], [4, 14], 'tentative', 'Surf & yoga retreat, very early idea', 26),
      trip('mia', 'Edinburgh', 'United Kingdom', [0, 26], [0, 29], 'confirmed', '', 24 * 6),
      // James
      trip('james', 'Tokyo', 'Japan', [1, 12], [1, 20], 'confirmed', 'Work trip but free in the evenings', 8),
      trip('james', 'Seoul', 'South Korea', [2, 5], [2, 12], 'likely', '', 40),
      trip('james', 'Amsterdam', 'Netherlands', [-1, 3], [-1, 6], 'confirmed', '', 24 * 40),
      // Aisha
      trip('aisha', 'Marrakech', 'Morocco', [1, 26], [2, 3], 'confirmed', 'Spanning two months — riad already booked', 14),
      trip('aisha', 'Porto', 'Portugal', [3, 14], [3, 22], 'likely', 'Port wine and azulejos', 60),
      trip('aisha', 'Istanbul', 'Turkey', [6, 2], [6, 9], 'tentative', '', 24 * 3),
      // Tom
      trip('tom', 'Osaka', 'Japan', [1, 14], [1, 19], 'tentative', 'If I can get the days off…', 5),
      trip('tom', 'Barcelona', 'Spain', [1, 21], [1, 25], 'likely', '', 36),
      trip('tom', 'Tulum', 'Mexico', [5, 1], [5, 8], 'likely', 'Cenotes!!', 24 * 2),
      // Sara
      trip('sara', 'Lisbon', 'Portugal', [3, 15], [3, 19], 'confirmed', 'Design conference + a few days off', 2),
      trip('sara', 'Reykjavik', 'Iceland', [0, 18], [0, 23], 'confirmed', 'Northern lights hunt', 24 * 4),
      trip('sara', 'Oaxaca', 'Mexico', [5, 5], [5, 12], 'tentative', '', 24 * 5),
      trip('sara', 'Hanoi', 'Vietnam', [2, 20], [2, 27], 'likely', 'Street food crawl', 18),
      // People you don't follow yet
      trip('leo', 'Tokyo', 'Japan', [1, 9], [1, 15], 'likely', '', 12),
      trip('nina', 'Rome', 'Italy', [2, 1], [2, 6], 'confirmed', '', 22),
    ],
    reactions: [
      { tripId: 't6', userId: 'james' },
      { tripId: 't6', userId: 'tom' },
      { tripId: 't9', userId: 'mia' },
      { tripId: 't18', userId: 'aisha' },
      { tripId: 't18', userId: ME },
      { tripId: 't12', userId: 'sara' },
      { tripId: 't17', userId: 'sara' },
      { tripId: 't1', userId: 'james' },
      { tripId: 't1', userId: 'mia' },
    ],
    friendships: [
      ...['mia', 'james', 'aisha', 'tom', 'sara'].map((f) => ({ userId: ME, friendId: f })),
      // Friends' own connections (so their profiles show realistic friend counts).
      ...([
        ['mia', ME], ['mia', 'james'], ['mia', 'sara'], ['mia', 'leo'],
        ['james', ME], ['james', 'mia'], ['james', 'tom'],
        ['aisha', ME], ['aisha', 'sara'], ['aisha', 'nina'],
        ['tom', ME], ['tom', 'james'], ['tom', 'leo'],
        ['sara', ME], ['sara', 'mia'], ['sara', 'aisha'], ['sara', 'nina'],
        ['leo', 'mia'], ['leo', 'tom'], ['nina', 'aisha'], ['nina', 'sara'],
      ] as const).map(([userId, friendId]) => ({ userId, friendId })),
    ],
  };
}
