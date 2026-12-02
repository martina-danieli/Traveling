// Shared profile layout for your own profile and friends' profiles.
import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '../theme';
import type { Profile, Trip } from '../types';
import { byStart, isUpcoming, useStore } from '../data/store';
import { countryByCode, countryByName, flag } from '../data/places';
import { monthsSpanned, ymKey, type YM } from '../lib/dates';
import { Avatar, Card, EmptyState, SectionTitle } from './ui';
import { TripRow } from './Trips';
import { MonthCalendar, Legend } from './CalendarView';

export function ProfileHeader({ profile, action }: { profile: Profile; action?: React.ReactNode }) {
  const c = useTheme();
  const s = useStore();
  const trips = s.data.trips.filter((t) => t.userId === profile.id);
  const upcoming = trips.filter((t) => isUpcoming(t));
  // Connections: people they follow or who follow them.
  const connections = new Set<string>();
  s.data.friendships.forEach((f) => {
    if (f.userId === profile.id) connections.add(f.friendId);
    if (f.friendId === profile.id) connections.add(f.userId);
  });
  const friendsCount = profile.id === s.me.id ? s.friends.length : connections.size;

  return (
    <View style={{ alignItems: 'center', gap: 6 }}>
      <Avatar profile={profile} size={84} pressable={false} />
      <Text style={{ color: c.text, fontSize: 24, fontWeight: '800', marginTop: 6 }}>{profile.name}</Text>
      <Text style={{ color: c.muted }}>📍 {profile.location}</Text>
      <View style={[styles.rolePill, { backgroundColor: c.primarySoft, borderColor: c.primaryBorder }]}>
        <Text style={{ color: c.primary, fontWeight: '700', fontSize: 12 }}>{profile.role}</Text>
      </View>
      {action ? <View style={{ marginTop: 8 }}>{action}</View> : null}
      <Card style={styles.stats}>
        <Stat value={upcoming.length} label="Trips planned" />
        <View style={[styles.sep, { backgroundColor: c.border }]} />
        <Stat value={friendsCount} label="Friends" />
        <View style={[styles.sep, { backgroundColor: c.border }]} />
        <Stat value={profile.visited.length} label="Countries" />
      </Card>
    </View>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  const c = useTheme();
  return (
    <View style={{ flex: 1, alignItems: 'center' }}>
      <Text style={{ color: c.text, fontSize: 22, fontWeight: '800' }}>{value}</Text>
      <Text style={{ color: c.muted, fontSize: 12 }}>{label}</Text>
    </View>
  );
}

export function UpcomingPlans({ profile, onTripPress, empty }: { profile: Profile; onTripPress?: (t: Trip) => void; empty?: React.ReactNode }) {
  const s = useStore();
  const trips = s.data.trips.filter((t) => t.userId === profile.id && isUpcoming(t)).sort(byStart);
  return (
    <View>
      <SectionTitle>Upcoming plans</SectionTitle>
      {trips.length ? trips.map((t) => <TripRow key={t.id} trip={t} showPerson={false} onPress={onTripPress ? () => onTripPress(t) : undefined} />) : empty ?? null}
    </View>
  );
}

export function PlacesVisited({ profile, right, onRemove }: { profile: Profile; right?: React.ReactNode; onRemove?: (code: string) => void }) {
  const c = useTheme();
  const countries = profile.visited.map((code) => countryByCode(code) ?? { code, name: code }).sort((a, b) => a.name.localeCompare(b.name));
  return (
    <View>
      <SectionTitle right={right}>Places visited</SectionTitle>
      <View style={styles.chips}>
        {countries.map((ct) => (
          <Pressable
            key={ct.code}
            disabled={!onRemove}
            onLongPress={() => onRemove?.(ct.code)}
            accessibilityHint={onRemove ? 'Long-press to remove' : undefined}
            style={[styles.chip, { backgroundColor: c.card, borderColor: c.border }]}
          >
            <Text style={{ fontSize: 16 }}>{flag(ct.code)}</Text>
            <Text style={{ color: c.text, fontWeight: '600', fontSize: 13 }}>{ct.name}</Text>
          </Pressable>
        ))}
        {!countries.length ? <Text style={{ color: c.muted }}>No countries yet.</Text> : null}
      </View>
    </View>
  );
}

/**
 * Friend's travel calendar: one mini month for every month they have an
 * upcoming trip; their days shaded, your own trips shown as rings.
 */
export function TravelCalendar({ profile }: { profile: Profile }) {
  const c = useTheme();
  const s = useStore();
  const theirTrips = s.data.trips.filter((t) => t.userId === profile.id && isUpcoming(t)).sort(byStart);
  const myTrips = s.data.trips.filter((t) => t.userId === s.me.id);
  const months = useMemo(() => {
    const seen = new Map<string, YM>();
    theirTrips.forEach((t) => monthsSpanned(t.startDate, t.endDate).forEach((m) => seen.set(ymKey(m), m)));
    return [...seen.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([, m]) => m);
  }, [theirTrips]);

  return (
    <View>
      <SectionTitle>Travel calendar</SectionTitle>
      {months.length ? (
        <>
          <View style={styles.miniGrid}>
            {months.map((m) => (
              <Pressable
                key={ymKey(m)}
                style={[styles.mini, { backgroundColor: c.card, borderColor: c.border }]}
                onPress={() => router.navigate({ pathname: '/calendar', params: { y: String(m.year), m: String(m.month) } })}
                accessibilityLabel={`Open calendar for this month`}
              >
                <MonthCalendar ym={m} mini myTrips={myTrips} friendTrips={theirTrips} />
              </Pressable>
            ))}
          </View>
          <Legend />
        </>
      ) : (
        <EmptyState emoji="🗓️" title={`${profile.name.split(' ')[0]} has no upcoming trips`} />
      )}
    </View>
  );
}

/** Small "Tokyo, Japan +2" style summary of where a person is going next. */
export function nextTripLabel(trips: Trip[]): string | null {
  const next = trips.filter((t) => isUpcoming(t)).sort(byStart)[0];
  if (!next) return null;
  return `${flag(countryByName(next.country)?.code)} ${next.city || next.country}`;
}

const styles = StyleSheet.create({
  rolePill: { borderRadius: 999, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 4 },
  stats: { flexDirection: 'row', alignSelf: 'stretch', marginTop: 14, paddingVertical: 14 },
  sep: { width: 0.5, alignSelf: 'stretch' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 999, borderWidth: 0.5, paddingHorizontal: 10, paddingVertical: 6 },
  miniGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  mini: { flexBasis: '47%', flexGrow: 1, minWidth: 200, borderRadius: 16, borderWidth: 0.5, padding: 10 },
});
