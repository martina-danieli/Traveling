// Tests for the calendar rules in CLAUDE.md. Run with: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { Trip } from '../src/types';
import { countLabel, dayInfo, destinationMatches, overlappingFriendTrips, ringFor } from '../src/lib/calendar';
import { formatRange, monthGrid, monthsSpanned, rangeInMonth } from '../src/lib/dates';
import { parseDestination, searchPlaces } from '../src/data/places';

let n = 0;
const trip = (userId: string, city: string, country: string, startDate: string, endDate: string, certainty: Trip['certainty'] = 'likely'): Trip =>
  ({ id: `x${++n}`, userId, city, country, startDate, endDate, certainty, createdAt: '2026-01-01T00:00:00Z' });

const JUL = { year: 2027, month: 6 };

test('friend count counts distinct friends, not trips', () => {
  const trips = [trip('mia', 'Kyoto', 'Japan', '2027-07-10', '2027-07-20'), trip('mia', 'Osaka', 'Japan', '2027-07-12', '2027-07-13'), trip('tom', 'Rome', 'Italy', '2027-07-12', '2027-07-12')];
  assert.equal(dayInfo('2027-07-12', [], trips).friendCount, 2);
  assert.equal(dayInfo('2027-07-11', [], trips).friendCount, 1);
  assert.equal(dayInfo('2027-07-21', [], trips).friendCount, 0);
});

test('count badge caps at 9+', () => {
  assert.equal(countLabel(1), '1');
  assert.equal(countLabel(9), '9');
  assert.equal(countLabel(10), '9+');
});

test('my ring uses the most certain of overlapping own trips', () => {
  const mine = [trip('me', 'A', 'Japan', '2027-07-01', '2027-07-10', 'tentative'), trip('me', 'B', 'Japan', '2027-07-05', '2027-07-06', 'confirmed'), trip('me', 'C', 'Japan', '2027-07-06', '2027-07-08', 'likely')];
  assert.equal(ringFor('2027-07-02', mine), 'tentative');
  assert.equal(ringFor('2027-07-06', mine), 'confirmed');
  assert.equal(ringFor('2027-07-07', mine), 'likely');
  assert.equal(ringFor('2027-07-11', mine), null);
});

test('overlapping matches on country within the month, not on dates', () => {
  const mine = [trip('me', 'Tokyo', 'Japan', '2027-07-01', '2027-07-05')];
  const friends = [
    trip('mia', 'Kyoto', 'Japan', '2027-07-20', '2027-07-25'), // same country, different dates -> shown
    trip('tom', 'Rome', 'Italy', '2027-07-02', '2027-07-04'), // same dates, other country -> hidden
    trip('sara', 'Osaka', 'Japan', '2027-08-02', '2027-08-04'), // same country, other month -> hidden
  ];
  assert.deepEqual(overlappingFriendTrips(JUL, mine, friends).map((t) => t.city), ['Kyoto']);
});

test('by destination: country search vs city search with nearby', () => {
  const friends = [trip('mia', 'Kyoto', 'Japan', '2027-07-10', '2027-07-12'), trip('tom', 'Tokyo', 'Japan', '2027-07-10', '2027-07-12'), trip('sara', 'Rome', 'Italy', '2027-07-10', '2027-07-12')];
  const country = destinationMatches(JUL, { kind: 'country', country: 'Japan' }, friends);
  assert.equal(country.matches.length, 2);
  assert.equal(country.nearby.length, 0);
  const city = destinationMatches(JUL, { kind: 'city', city: 'Kyoto', country: 'Japan' }, friends);
  assert.deepEqual(city.matches.map((t) => t.userId), ['mia']);
  assert.deepEqual(city.nearby.map((t) => t.userId), ['tom']);
});

test('trips spanning months appear in every month they touch', () => {
  assert.ok(rangeInMonth('2027-07-28', '2027-08-03', JUL));
  assert.ok(rangeInMonth('2027-07-28', '2027-08-03', { year: 2027, month: 7 }));
  assert.ok(!rangeInMonth('2027-07-28', '2027-08-03', { year: 2027, month: 8 }));
  assert.equal(monthsSpanned('2027-11-20', '2028-01-05').length, 3);
});

test('month grid starts on Monday and has whole weeks', () => {
  const grid = monthGrid({ year: 2026, month: 11 }); // Dec 2026 starts on a Tuesday
  assert.equal(grid[0][0], null);
  assert.equal(grid[0][1], '2026-12-01');
  assert.ok(grid.every((w) => w.length === 7));
});

test('date ranges display like "Jul 10–24"', () => {
  const y = new Date().getFullYear();
  assert.equal(formatRange(`${y}-07-10`, `${y}-07-24`), 'Jul 10–24');
  assert.equal(formatRange(`${y}-07-28`, `${y}-08-03`), 'Jul 28 – Aug 3');
});

test('destination parsing and autocomplete', () => {
  assert.deepEqual(parseDestination('Tokyo, Japan'), { city: 'Tokyo', country: 'Japan' });
  assert.deepEqual(parseDestination('japan'), { city: '', country: 'Japan' });
  assert.deepEqual(parseDestination('Kyoto'), { city: 'Kyoto', country: 'Japan' });
  assert.equal(parseDestination('Atlantis'), null);
  const s = searchPlaces('jap');
  assert.equal(s[0].kind, 'country');
  assert.ok(searchPlaces('kyo').some((p) => p.kind === 'city' && p.label === 'Kyoto, Japan'));
  assert.ok(searchPlaces('sao').some((p) => p.label.startsWith('São Paulo')), 'accent-insensitive');
});
