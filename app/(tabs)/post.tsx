// Post: "Share a trip" form. Also used to edit one of your trips (?edit=<tripId>).
import React, { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { CERTAINTY_LABEL, useTheme } from '@/theme';
import type { Certainty } from '@/types';
import { useStore } from '@/data/store';
import { flagForCountry, parseDestination, placeLabel } from '@/data/places';
import { formatRange, ymOf } from '@/lib/dates';
import { Button, Card, Screen, SectionTitle } from '@/components/ui';
import { PlaceSearch } from '@/components/PlaceSearch';
import { DateRangePicker } from '@/components/DateRangePicker';

const CERTAINTIES: { value: Certainty; emoji: string; hint: string }[] = [
  { value: 'tentative', emoji: '💭', hint: 'Just an idea for now' },
  { value: 'likely', emoji: '🤞', hint: 'Probably happening' },
  { value: 'confirmed', emoji: '✅', hint: 'Booked or as good as' },
];

export default function PostScreen() {
  const c = useTheme();
  const s = useStore();
  const params = useLocalSearchParams<{ edit?: string }>();
  const editing = params.edit ? s.data.trips.find((t) => t.id === params.edit && t.userId === s.me.id) : undefined;

  const [dest, setDest] = useState('');
  const [start, setStart] = useState<string | null>(null);
  const [end, setEnd] = useState<string | null>(null);
  const [certainty, setCertainty] = useState<Certainty>('tentative');
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [shared, setShared] = useState<{ id: string; label: string; start: string } | null>(null);

  // Load the trip being edited into the form.
  useEffect(() => {
    if (editing) {
      setDest(placeLabel(editing));
      setStart(editing.startDate);
      setEnd(editing.endDate);
      setCertainty(editing.certainty);
      setNote(editing.note ?? '');
      setShared(null);
      setError(null);
    }
  }, [editing?.id]);

  const reset = () => {
    setDest(''); setStart(null); setEnd(null); setCertainty('tentative'); setNote(''); setError(null);
    if (params.edit) router.setParams({ edit: undefined });
  };

  const submit = () => {
    if (!dest.trim()) return setError('Where are you thinking of going? Add a destination.');
    const place = parseDestination(dest);
    if (!place) return setError('Please add the country too, like “Tokyo, Japan”.');
    if (!start) return setError('Pick your dates: tap a start day, then an end day.');
    const payload = { ...place, startDate: start, endDate: end ?? start, certainty, note };
    if (editing) {
      s.updateTrip(editing.id, payload);
      reset();
      router.navigate('/profile');
      return;
    }
    const trip = s.addTrip(payload);
    setShared({ id: trip.id, label: placeLabel(trip), start: trip.startDate });
    reset();
  };

  if (shared) {
    const ym = ymOf(shared.start);
    return (
      <Screen title="Shared!">
        <Card style={{ alignItems: 'center', gap: 10, paddingVertical: 28 }}>
          <Text style={{ fontSize: 44 }}>🎉</Text>
          <Text style={{ color: c.text, fontSize: 18, fontWeight: '800', textAlign: 'center' }}>Your {shared.label} plan is live</Text>
          <Text style={{ color: c.muted, textAlign: 'center' }}>Friends can now see you might be there, and tell you if they might join.</Text>
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
            <Button label="See it on the calendar" onPress={() => { setShared(null); router.navigate({ pathname: '/calendar', params: { y: String(ym.year), m: String(ym.month) } }); }} />
            <Button label="Share another" variant="ghost" onPress={() => setShared(null)} />
          </View>
        </Card>
      </Screen>
    );
  }

  return (
    <Screen
      title={editing ? 'Edit trip' : 'Share a trip'}
      subtitle={editing ? undefined : 'Fuzzy plans welcome. Nothing is set in stone.'}
      right={editing ? <Button small variant="ghost" label="Cancel" onPress={() => { reset(); router.navigate('/profile'); }} /> : null}
    >
      <SectionTitle>Destination</SectionTitle>
      <PlaceSearch
        value={dest}
        onChangeText={(t) => { setDest(t); setError(null); }}
        onSelect={(p) => setDest(p.label)}
        placeholder="City and country, e.g. Tokyo, Japan"
      />

      <View style={{ zIndex: -1 }}>
        <SectionTitle right={start ? <Text style={{ color: c.primary, fontWeight: '700' }}>{formatRange(start, end ?? start)}</Text> : null}>
          When (roughly)
        </SectionTitle>
        <Card>
          <DateRangePicker start={start} end={end} onChange={(a, b) => { setStart(a); setEnd(b); setError(null); }} />
          <Text style={{ color: c.muted, fontSize: 12, textAlign: 'center', marginTop: 6 }}>
            {!start ? 'Tap the first day' : !end ? 'Now tap the last day (or keep it a single day)' : 'Tap any day to start over'}
          </Text>
        </Card>

        <SectionTitle>How sure are you?</SectionTitle>
        <View style={{ gap: 8 }}>
          {CERTAINTIES.map((o) => {
            const active = o.value === certainty;
            const tag = c.tag[o.value];
            return (
              <Pressable
                key={o.value}
                onPress={() => setCertainty(o.value)}
                accessibilityRole="radio"
                accessibilityState={{ checked: active }}
                style={[styles.option, { backgroundColor: active ? tag.bg : c.card, borderColor: active ? tag.fg : c.border }]}
              >
                <Text style={{ fontSize: 22 }}>{o.emoji}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: active ? tag.fg : c.text, fontWeight: '700', fontSize: 15 }}>{CERTAINTY_LABEL[o.value]}</Text>
                  <Text style={{ color: c.muted, fontSize: 13 }}>{o.hint}</Text>
                </View>
                <Ionicons name={active ? 'radio-button-on' : 'radio-button-off'} size={22} color={active ? tag.fg : c.muted} />
              </Pressable>
            );
          })}
        </View>

        <SectionTitle>Note (optional)</SectionTitle>
        <TextInput
          value={note}
          onChangeText={setNote}
          placeholder="e.g. Looking for a ramen buddy 🍜"
          placeholderTextColor={c.muted}
          multiline
          maxLength={280}
          style={[styles.note, { color: c.text, backgroundColor: c.card, borderColor: c.border }]}
        />
        <Text style={{ color: c.muted, fontSize: 12, textAlign: 'right', marginTop: 4 }}>{note.length}/280</Text>

        {error ? (
          <View style={[styles.error, { backgroundColor: c.dark ? '#3A1A17' : '#FEF3F2' }]} accessibilityRole="alert">
            <Ionicons name="alert-circle" size={18} color={c.danger} />
            <Text style={{ color: c.danger, flex: 1 }}>{error}</Text>
          </View>
        ) : null}

        {dest && start ? (
          <Text style={{ color: c.muted, textAlign: 'center', marginTop: 14 }}>
            {flagForCountry(parseDestination(dest)?.country ?? '')} {dest} · {formatRange(start, end ?? start)}
          </Text>
        ) : null}

        <Button label={editing ? 'Save changes' : 'Share trip plan'} onPress={submit} style={{ marginTop: 14 }} />
        {editing ? (
          <Button
            label="Delete this trip"
            variant="danger"
            style={{ marginTop: 10 }}
            onPress={() => {
              const ok = Platform.OS === 'web' ? window.confirm('Delete this trip plan?') : true;
              if (!ok) return;
              s.deleteTrip(editing.id);
              reset();
              router.navigate('/profile');
            }}
          />
        ) : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  option: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderRadius: 16, padding: 12 },
  note: { borderWidth: 1, borderRadius: 16, padding: 12, minHeight: 90, fontSize: 15, textAlignVertical: 'top', outlineStyle: 'none' as any },
  error: { flexDirection: 'row', gap: 8, alignItems: 'center', padding: 12, borderRadius: 12, marginTop: 14 },
});
