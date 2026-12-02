// Feed: friends' FUTURE trip plans only, newest posts first.
import React, { useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/theme';
import { isUpcoming, useStore } from '@/data/store';
import { Button, EmptyState, MAX_WIDTH, Screen } from '@/components/ui';
import { TripCard } from '@/components/Trips';

export default function FeedScreen() {
  const c = useTheme();
  const s = useStore();

  const trips = useMemo(() => {
    const friendIds = new Set(s.friends.map((f) => f.id));
    return s.data.trips
      .filter((t) => friendIds.has(t.userId) && isUpcoming(t))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [s.data.trips, s.friends]);

  return (
    <View style={{ flex: 1 }}>
      <Screen title="Wandr" subtitle="Where your friends might be heading">
        <View style={{ gap: 12 }}>
          {trips.length ? (
            trips.map((t) => <TripCard key={t.id} trip={t} />)
          ) : (
            <EmptyState
              emoji="🌍"
              title="No upcoming plans from friends yet"
              text="When friends share trip ideas, they'll show up here. Why not go first?"
              action={<Button label="Share a trip plan" onPress={() => router.navigate('/post')} style={{ marginTop: 8 }} />}
            />
          )}
        </View>
      </Screen>
      {/* FAB sits inside the centered column so it stays near the content on wide screens. */}
      <View pointerEvents="box-none" style={styles.fabLane}>
        <View pointerEvents="box-none" style={styles.fabColumn}>
      <Pressable
        onPress={() => router.navigate('/post')}
        accessibilityRole="button"
        accessibilityLabel="Share a trip plan"
        style={({ pressed }) => [styles.fab, { backgroundColor: c.primary, opacity: pressed ? 0.9 : 1 }]}
      >
        <Ionicons name="add" size={30} color={c.onPrimary} />
      </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fabLane: { position: 'absolute', bottom: 24, left: 0, right: 0, alignItems: 'center' },
  fabColumn: { width: '100%', maxWidth: MAX_WIDTH, alignItems: 'flex-end', paddingRight: 20 },
  fab: { width: 58, height: 58, borderRadius: 29,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#534AB7', shadowOpacity: 0.35, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 8,
  },
});
