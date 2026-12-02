// Friend profile: same layout as your own, plus Follow toggle and travel calendar.
import React from 'react';
import { Stack, useLocalSearchParams, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useStore } from '@/data/store';
import { useTheme } from '@/theme';
import { Button, EmptyState, Screen } from '@/components/ui';
import { PlacesVisited, ProfileHeader, TravelCalendar, UpcomingPlans } from '@/components/ProfileView';

export default function FriendProfileScreen() {
  const c = useTheme();
  const s = useStore();
  const { id } = useLocalSearchParams<{ id: string }>();
  const profile = id ? s.profile(id) : undefined;

  if (!profile) {
    return (
      <Screen>
        <Stack.Screen options={{ title: 'Profile' }} />
        <EmptyState emoji="🤷" title="We couldn't find this person" action={<Button label="Back to Feed" onPress={() => router.replace('/')} />} />
      </Screen>
    );
  }
  if (profile.id === s.me.id) {
    router.replace('/profile');
    return null;
  }

  const following = s.isFollowing(profile.id);
  return (
    <Screen>
      <Stack.Screen options={{ title: profile.name }} />
      <ProfileHeader
        profile={profile}
        action={
          <Button
            small
            label={following ? 'Following' : 'Follow'}
            variant={following ? 'soft' : 'primary'}
            icon={<Ionicons name={following ? 'checkmark' : 'person-add'} size={15} color={following ? c.primary : c.onPrimary} />}
            onPress={() => s.toggleFollow(profile.id)}
          />
        }
      />
      <UpcomingPlans profile={profile} empty={<EmptyState emoji="🧳" title="No upcoming plans yet" />} />
      <PlacesVisited profile={profile} />
      <TravelCalendar profile={profile} />
    </Screen>
  );
}
