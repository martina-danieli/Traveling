// Trip displays: the Feed card and the compact list row.
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme';
import type { Trip } from '../types';
import { useStore } from '../data/store';
import { formatRange, relativeStart, timeAgo } from '../lib/dates';
import { flagForCountry, placeLabel } from '../data/places';
import { Avatar, Card, CertaintyTag, NameLink, Pill } from './ui';

/** Feed card: avatar + name, "shared a trip plan", certainty, destination, dates, note, reaction. */
export function TripCard({ trip }: { trip: Trip }) {
  const c = useTheme();
  const s = useStore();
  const author = s.profile(trip.userId);
  if (!author) return null;
  const isMine = trip.userId === s.me.id;
  const reacted = s.hasReacted(trip.id);
  const count = s.reactionCount(trip.id);
  const reactors = s.reactors(trip.id);

  return (
    <Card style={{ gap: 10 }}>
      <View style={styles.cardHead}>
        <Avatar profile={author} size={42} />
        <View style={{ flex: 1 }}>
          <Text style={{ color: c.muted, fontSize: 14 }} numberOfLines={2}>
            <NameLink profile={author} /> shared a trip plan
          </Text>
          <Text style={{ color: c.muted, fontSize: 12, marginTop: 1 }}>{timeAgo(trip.createdAt)}</Text>
        </View>
        <CertaintyTag certainty={trip.certainty} short />
      </View>

      <View>
        <Text style={[styles.dest, { color: c.text }]}>
          {flagForCountry(trip.country)} {placeLabel(trip)}
        </Text>
        <View style={styles.metaRow}>
          <Pill tone="primary">{formatRange(trip.startDate, trip.endDate)}</Pill>
          <Text style={{ color: c.muted, fontSize: 12 }}>{relativeStart(trip.startDate, trip.endDate)}</Text>
        </View>
      </View>

      {trip.note ? <Text style={{ color: c.text, fontSize: 15, lineHeight: 21 }}>{trip.note}</Text> : null}

      <View style={[styles.reactRow, { borderTopColor: c.border }]}>
        {isMine ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Ionicons name="people-outline" size={16} color={c.muted} />
            <Text style={{ color: c.muted, fontSize: 13 }}>Your plan</Text>
          </View>
        ) : (
          <Pressable
            onPress={() => s.toggleReaction(trip.id)}
            accessibilityRole="button"
            accessibilityState={{ selected: reacted }}
            style={({ pressed }) => [
              styles.reactBtn,
              {
                backgroundColor: reacted ? c.primary : c.primarySoft,
                borderColor: reacted ? c.primary : c.primaryBorder,
                opacity: pressed ? 0.85 : 1,
              },
            ]}
          >
            <Ionicons name={reacted ? 'checkmark-circle' : 'hand-right-outline'} size={16} color={reacted ? c.onPrimary : c.primary} />
            <Text style={{ color: reacted ? c.onPrimary : c.primary, fontWeight: '700', fontSize: 13 }}>
              {reacted ? 'I might join!' : 'I might be there too!'}
            </Text>
          </Pressable>
        )}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <View style={{ flexDirection: 'row' }}>
            {reactors.slice(0, 3).map((p, i) => (
              <View key={p.id} style={{ marginLeft: i ? -8 : 0, borderRadius: 12, borderWidth: 2, borderColor: c.card }}>
                <Avatar profile={p} size={20} pressable={false} />
              </View>
            ))}
          </View>
          <Text style={{ color: c.muted, fontSize: 13, fontWeight: '600' }}>{count} interested</Text>
        </View>
      </View>
    </Card>
  );
}

/**
 * Compact list row used in calendar lists and profiles.
 * Friend rows: friend color bar + avatar. Own rows: ring-color bar.
 * Always shows the certainty tag (never a country tag).
 */
export function TripRow({ trip, badge, onPress, showPerson = true }: { trip: Trip; badge?: string; onPress?: () => void; showPerson?: boolean }) {
  const c = useTheme();
  const s = useStore();
  const person = s.profile(trip.userId);
  const isMine = trip.userId === s.me.id;
  const bar = isMine ? c.ring[trip.certainty] : person?.avatarColor ?? c.border;

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [styles.row, { backgroundColor: c.card, borderColor: c.border, opacity: pressed ? 0.85 : 1 }]}
    >
      <View style={[styles.bar, { backgroundColor: bar }]} />
      {showPerson && person && !isMine ? <Avatar profile={person} size={34} /> : null}
      <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
        <Text style={{ color: c.text, fontWeight: '700', fontSize: 15 }} numberOfLines={1}>
          {flagForCountry(trip.country)} {placeLabel(trip)}
        </Text>
        <Text style={{ color: c.muted, fontSize: 13 }} numberOfLines={1}>
          {showPerson && person && !isMine ? (
            <>
              <NameLink profile={person} style={{ color: c.muted, fontWeight: '600' }} />
              {' · '}
            </>
          ) : null}
          {formatRange(trip.startDate, trip.endDate)}
        </Text>
      </View>
      <View style={{ alignItems: 'flex-end', gap: 4 }}>
        <CertaintyTag certainty={trip.certainty} short />
        {badge ? <Pill>{badge}</Pill> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  dest: { fontSize: 21, fontWeight: '800', letterSpacing: -0.3 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 },
  reactRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderTopWidth: 0.5, paddingTop: 10, gap: 8, flexWrap: 'wrap' },
  reactBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 999, borderWidth: 1, paddingHorizontal: 12, paddingVertical: 7 },
  row: {
    flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 14, borderWidth: 0.5,
    paddingVertical: 10, paddingRight: 12, paddingLeft: 14, overflow: 'hidden', marginBottom: 8,
  },
  bar: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 4 },
});
