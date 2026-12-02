// Your own profile: details, stats, upcoming plans, places visited,
// plus friends / people to follow and settings.
import React, { useState } from 'react';
import { Alert, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/theme';
import { useStore } from '@/data/store';
import { Avatar, Button, Card, EmptyState, NameLink, Screen, SectionTitle } from '@/components/ui';
import { PlacesVisited, ProfileHeader, UpcomingPlans, nextTripLabel } from '@/components/ProfileView';
import { PlaceSearch } from '@/components/PlaceSearch';

function confirm(message: string, onYes: () => void) {
  if (Platform.OS === 'web') {
    if (window.confirm(message)) onYes();
  } else {
    Alert.alert('Are you sure?', message, [{ text: 'Cancel', style: 'cancel' }, { text: 'Yes', style: 'destructive', onPress: onYes }]);
  }
}

export default function ProfileScreen() {
  const c = useTheme();
  const s = useStore();
  const me = s.me;
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: me.name, location: me.location, role: me.role });
  const [addingCountry, setAddingCountry] = useState(false);
  const [countryText, setCountryText] = useState('');

  const others = s.data.profiles.filter((p) => p.id !== me.id);
  const suggestions = others.filter((p) => !s.isFollowing(p.id));

  const startEdit = () => { setForm({ name: me.name, location: me.location, role: me.role }); setEditing(true); };
  const saveEdit = () => {
    if (!form.name.trim()) return;
    s.updateMe({ name: form.name.trim(), location: form.location.trim() || 'Somewhere on Earth', role: form.role.trim() || 'Traveler' });
    setEditing(false);
  };

  return (
    <Screen>
      {editing ? (
        <Card style={{ gap: 10 }}>
          <Text style={{ color: c.text, fontWeight: '800', fontSize: 18 }}>Edit profile</Text>
          {([
            ['name', 'Name', 'Your name'],
            ['location', 'Location', 'e.g. Milan, Italy'],
            ['role', 'Role', 'e.g. International student'],
          ] as const).map(([key, label, ph]) => (
            <View key={key} style={{ gap: 4 }}>
              <Text style={{ color: c.muted, fontSize: 13, fontWeight: '600' }}>{label}</Text>
              <TextInput
                value={form[key]}
                onChangeText={(v) => setForm({ ...form, [key]: v })}
                placeholder={ph}
                placeholderTextColor={c.muted}
                style={[styles.input, { color: c.text, borderColor: c.border, backgroundColor: c.bg }]}
              />
            </View>
          ))}
          <View style={{ flexDirection: 'row', gap: 8, justifyContent: 'flex-end' }}>
            <Button small variant="ghost" label="Cancel" onPress={() => setEditing(false)} />
            <Button small label="Save" onPress={saveEdit} disabled={!form.name.trim()} />
          </View>
        </Card>
      ) : (
        <ProfileHeader
          profile={me}
          action={<Button small variant="ghost" label="Edit profile" icon={<Ionicons name="create-outline" size={15} color={c.text} />} onPress={startEdit} />}
        />
      )}

      <UpcomingPlans
        profile={me}
        onTripPress={(t) => router.navigate({ pathname: '/post', params: { edit: t.id } })}
        empty={
          <EmptyState emoji="🧳" title="No plans yet" text="Even a vague idea counts."
            action={<Button small label="Share a trip plan" onPress={() => router.navigate('/post')} />} />
        }
      />
      <Text style={{ color: c.muted, fontSize: 12, marginTop: -2 }}>Tap a plan to edit or delete it.</Text>

      <PlacesVisited
        profile={me}
        onRemove={(code) => confirm('Remove this country from your list?', () => s.updateMe({ visited: me.visited.filter((v) => v !== code) }))}
        right={
          <Pressable onPress={() => setAddingCountry((v) => !v)} accessibilityRole="button" hitSlop={8}>
            <Text style={{ color: c.primary, fontWeight: '700' }}>{addingCountry ? 'Done' : '+ Add'}</Text>
          </Pressable>
        }
      />
      {addingCountry ? (
        <View style={{ marginTop: 10, zIndex: 10 }}>
          <PlaceSearch
            value={countryText}
            onChangeText={setCountryText}
            kinds={['country']}
            placeholder="Add a country you've visited"
            autoFocus
            onSelect={(p) => {
              if (!me.visited.includes(p.code)) s.updateMe({ visited: [...me.visited, p.code] });
              setCountryText('');
            }}
          />
          <Text style={{ color: c.muted, fontSize: 12, marginTop: 6 }}>Long-press a country to remove it.</Text>
        </View>
      ) : null}

      <View style={{ zIndex: -1 }}>
        <SectionTitle>Friends ({s.friends.length})</SectionTitle>
        {s.friends.map((p) => (
          <PersonRow key={p.id} id={p.id} />
        ))}
        {!s.friends.length ? <Text style={{ color: c.muted }}>You're not following anyone yet.</Text> : null}

        {suggestions.length ? (
          <>
            <SectionTitle>People you may know</SectionTitle>
            {suggestions.map((p) => <PersonRow key={p.id} id={p.id} />)}
          </>
        ) : null}

        <SectionTitle>Demo</SectionTitle>
        <Card style={{ gap: 10 }}>
          <Text style={{ color: c.muted, fontSize: 13 }}>
            This is a preview of Wandr with sample friends. Everything you add is saved on this device only.
          </Text>
          <Button small variant="danger" label="Reset demo data" onPress={() => confirm('Reset all data back to the demo? Your changes will be lost.', s.resetDemo)} />
        </Card>
      </View>
    </Screen>
  );
}

function PersonRow({ id }: { id: string }) {
  const c = useTheme();
  const s = useStore();
  const p = s.profile(id)!;
  const following = s.isFollowing(id);
  const next = nextTripLabel(s.data.trips.filter((t) => t.userId === id));
  return (
    <View style={[styles.person, { backgroundColor: c.card, borderColor: c.border }]}>
      <View style={[styles.bar, { backgroundColor: p.avatarColor }]} />
      <Avatar profile={p} size={38} />
      <View style={{ flex: 1 }}>
        <NameLink profile={p} />
        <Text style={{ color: c.muted, fontSize: 12 }} numberOfLines={1}>{p.location}{next ? ` · next: ${next}` : ''}</Text>
      </View>
      <Button small variant={following ? 'soft' : 'primary'} label={following ? 'Following' : 'Follow'} onPress={() => s.toggleFollow(id)} />
    </View>
  );
}

const styles = StyleSheet.create({
  input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, fontSize: 15 },
  person: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 14, borderWidth: 0.5, padding: 10, paddingLeft: 14, marginBottom: 8, overflow: 'hidden' },
  bar: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 4 },
});
