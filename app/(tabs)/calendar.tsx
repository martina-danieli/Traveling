// Calendar: monthly view with three tabs — All trips, Overlapping, By destination.
import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/theme';
import type { Trip } from '@/types';
import { byStart, useStore } from '@/data/store';
import { currentYM, formatDay, rangeCovers, shiftYM, type YM } from '@/lib/dates';
import { destinationMatches, inMonth, overlappingFriendTrips, type DestinationQuery } from '@/lib/calendar';
import { flag, countryByName } from '@/data/places';
import { Card, Divider, Pill, Screen, SectionTitle, Segmented, openProfile } from '@/components/ui';
import { Legend, MonthCalendar } from '@/components/CalendarView';
import { TripRow } from '@/components/Trips';
import { PlaceSearch } from '@/components/PlaceSearch';

type Tab = 'all' | 'overlap' | 'dest';

export default function CalendarScreen() {
  const c = useTheme();
  const s = useStore();
  const params = useLocalSearchParams<{ y?: string; m?: string }>();
  const [ym, setYm] = useState<YM>(currentYM);
  const [tab, setTab] = useState<Tab>('all');
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState<DestinationQuery | null>(null);
  const [selectedDay, setSelectedDay] = useState<string | null>(null);

  // Allow other screens to open the calendar on a given month.
  useEffect(() => {
    if (params.y && params.m) setYm({ year: Number(params.y), month: Number(params.m) });
  }, [params.y, params.m]);

  const changeMonth = (next: YM) => { setYm(next); setSelectedDay(null); };

  const friendIds = useMemo(() => new Set(s.friends.map((f) => f.id)), [s.friends]);
  const myTrips = useMemo(() => s.data.trips.filter((t) => t.userId === s.me.id).sort(byStart), [s.data.trips, s.me.id]);
  const allFriendTrips = useMemo(() => s.data.trips.filter((t) => friendIds.has(t.userId)).sort(byStart), [s.data.trips, friendIds]);

  const myMonth = myTrips.filter(inMonth(ym));
  const friendMonth = allFriendTrips.filter(inMonth(ym));

  // What the calendar shows for friends depends on the tab.
  let calendarFriendTrips: Trip[] = friendMonth;
  let sections: { title: string; trips: Trip[]; badge?: string; empty?: string }[] = [];
  let prompt: string | null = null;

  if (tab === 'all') {
    sections = [
      { title: 'Your trips', trips: myMonth, empty: 'No plans of yours this month.' },
      { title: 'Friends’ trips', trips: friendMonth, empty: 'No friends travelling this month.' },
    ];
  } else if (tab === 'overlap') {
    calendarFriendTrips = overlappingFriendTrips(ym, myTrips, allFriendTrips);
    sections = [
      { title: 'Your trips', trips: myMonth, empty: 'Add a trip this month to see who’s heading to the same country.' },
      { title: 'Friends in same country', trips: calendarFriendTrips, empty: myMonth.length ? 'No friends heading to the same countries this month.' : undefined },
    ];
  } else if (query) {
    const { matches, nearby } = destinationMatches(ym, query, allFriendTrips);
    calendarFriendTrips = matches;
    const place = query.kind === 'city' ? query.city : query.country;
    sections = [
      { title: `Friends going to ${place}`, trips: matches, empty: `No friends in ${place} this month.` },
      ...(query.kind === 'city' ? [{ title: `Friends close by in ${query.country}`, trips: nearby, badge: 'Nearby', empty: 'Nobody else in the country.' }] : []),
      { title: 'Your trips', trips: myMonth, empty: 'No plans of yours this month.' },
    ];
  } else {
    prompt = 'Search a city or country above.';
    sections = [{ title: 'Friends’ trips this month', trips: friendMonth, empty: 'No friends travelling this month.' }];
  }

  const onDayTrips = selectedDay
    ? [...myMonth, ...calendarFriendTrips].filter((t) => rangeCovers(t.startDate, t.endDate, selectedDay))
    : [];

  const openTrip = (t: Trip) => {
    if (t.userId === s.me.id) router.navigate({ pathname: '/post', params: { edit: t.id } });
    else openProfile(t.userId, s.me.id);
  };

  return (
    <Screen title="Calendar">
      <Segmented<Tab>
        value={tab}
        onChange={(t) => { setTab(t); setSelectedDay(null); }}
        options={[
          { value: 'all', label: 'All trips' },
          { value: 'overlap', label: 'Overlapping' },
          { value: 'dest', label: 'By destination' },
        ]}
      />

      {tab === 'dest' ? (
        <View style={{ marginTop: 12, zIndex: 10 }}>
          {query ? (
            <View style={{ flexDirection: 'row' }}>
              <Pressable
                onPress={() => { setQuery(null); setSearch(''); }}
                accessibilityRole="button"
                accessibilityLabel="Clear destination"
                style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: c.primarySoft, borderColor: c.primaryBorder, borderWidth: 1, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 7 }}
              >
                <Text style={{ fontSize: 16 }}>{flag(countryByName(query.country)?.code)}</Text>
                <Text style={{ color: c.primary, fontWeight: '700' }}>{query.kind === 'city' ? `${query.city}, ${query.country}` : query.country}</Text>
                <Text style={{ color: c.primary, fontSize: 11, opacity: 0.8 }}>{query.kind === 'city' ? 'City' : 'Country'}</Text>
                <Ionicons name="close" size={16} color={c.primary} />
              </Pressable>
            </View>
          ) : (
            <PlaceSearch
              value={search}
              onChangeText={setSearch}
              placeholder="Search a city or country"
              onSelect={(p) => {
                setQuery(p.kind === 'city' ? { kind: 'city', city: p.city, country: p.country } : { kind: 'country', country: p.country });
                setSearch('');
                setSelectedDay(null);
              }}
            />
          )}
        </View>
      ) : null}

      <Card style={{ marginTop: 12, zIndex: -1 }}>
        <MonthCalendar
          ym={ym}
          myTrips={myTrips}
          friendTrips={calendarFriendTrips}
          onPrev={() => changeMonth(shiftYM(ym, -1))}
          onNext={() => changeMonth(shiftYM(ym, 1))}
          onToday={() => changeMonth(currentYM())}
          selectedDay={selectedDay}
          onDayPress={(d) => setSelectedDay(d === selectedDay ? null : d)}
        />
        <Legend />
      </Card>

      <View style={{ zIndex: -1 }}>
        {selectedDay ? (
          <Card style={{ marginTop: 12, gap: 8 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ color: c.text, fontWeight: '800' }}>{formatDay(selectedDay)}</Text>
              <Pressable onPress={() => setSelectedDay(null)} accessibilityLabel="Close day details" hitSlop={8}>
                <Ionicons name="close" size={18} color={c.muted} />
              </Pressable>
            </View>
            {onDayTrips.length ? (
              onDayTrips.map((t) => <TripRow key={t.id} trip={t} onPress={() => openTrip(t)} />)
            ) : (
              <Text style={{ color: c.muted }}>Nobody’s planning to travel this day (yet).</Text>
            )}
          </Card>
        ) : null}

        {prompt ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 16, justifyContent: 'center' }}>
            <Ionicons name="search" size={16} color={c.primary} />
            <Text style={{ color: c.primary, fontWeight: '600' }}>{prompt}</Text>
          </View>
        ) : null}

        {sections.map((sec, i) => (
          <View key={sec.title}>
            {tab === 'dest' && query && i > 0 ? <Divider /> : null}
            <SectionTitle right={<Pill>{String(sec.trips.length)}</Pill>}>{sec.title}</SectionTitle>
            {sec.trips.length ? (
              sec.trips.map((t) => <TripRow key={t.id} trip={t} badge={sec.badge} onPress={() => openTrip(t)} />)
            ) : sec.empty ? (
              <Text style={{ color: c.muted, marginBottom: 6 }}>{sec.empty}</Text>
            ) : null}
          </View>
        ))}

      </View>
    </Screen>
  );
}
