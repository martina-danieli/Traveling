// Text input with country/city autocomplete. Each suggestion is labeled City or Country.
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme';
import { flag, searchPlaces, type PlaceSuggestion } from '../data/places';

export function PlaceSearch({
  value, onChangeText, onSelect, placeholder, kinds, autoFocus,
}: {
  value: string;
  onChangeText: (t: string) => void;
  onSelect: (p: PlaceSuggestion) => void;
  placeholder?: string;
  kinds?: ('city' | 'country')[];
  autoFocus?: boolean;
}) {
  const c = useTheme();
  const [focused, setFocused] = useState(false);
  const suggestions = useMemo(() => searchPlaces(value, 7, kinds), [value, kinds]);
  const exact = suggestions.length === 1 && suggestions[0].label.toLowerCase() === value.trim().toLowerCase();
  const open = focused && value.trim().length > 0 && suggestions.length > 0 && !exact;

  return (
    <View style={{ zIndex: 10 }}>
      <View style={[styles.inputWrap, { backgroundColor: c.card, borderColor: focused ? c.primary : c.border }]}>
        <Ionicons name="search" size={18} color={c.muted} />
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={c.muted}
          onFocus={() => setFocused(true)}
          // Delay so a tap on a suggestion registers before the list closes.
          onBlur={() => setTimeout(() => setFocused(false), 150)}
          autoFocus={autoFocus}
          autoCorrect={false}
          autoCapitalize="words"
          style={[styles.input, { color: c.text }]}
          accessibilityLabel={placeholder}
          onSubmitEditing={() => suggestions[0] && onSelect(suggestions[0])}
        />
        {value ? (
          <Pressable onPress={() => onChangeText('')} accessibilityLabel="Clear" hitSlop={8}>
            <Ionicons name="close-circle" size={18} color={c.muted} />
          </Pressable>
        ) : null}
      </View>
      {open ? (
        <View style={[styles.dropdown, { backgroundColor: c.card, borderColor: c.border }]}>
          {suggestions.map((s) => (
            <Pressable
              key={s.kind + s.label}
              onPress={() => { onSelect(s); setFocused(false); }}
              style={({ pressed, hovered }: any) => [styles.option, (pressed || hovered) && { backgroundColor: c.cardAlt }]}
            >
              <Text style={{ fontSize: 18 }}>{flag(s.code)}</Text>
              <Text style={{ color: c.text, flex: 1, fontSize: 15 }} numberOfLines={1}>{s.label}</Text>
              <View style={[styles.kind, { backgroundColor: s.kind === 'country' ? c.primarySoft : c.cardAlt }]}>
                <Text style={{ color: s.kind === 'country' ? c.primary : c.muted, fontSize: 11, fontWeight: '700' }}>
                  {s.kind === 'country' ? 'Country' : 'City'}
                </Text>
              </View>
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  inputWrap: { flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderRadius: 999, paddingHorizontal: 14 },
  input: { flex: 1, paddingVertical: 11, fontSize: 16, outlineStyle: 'none' as any },
  dropdown: {
    position: 'absolute', top: 50, left: 0, right: 0, borderWidth: 0.5, borderRadius: 16, paddingVertical: 6,
    shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 16, shadowOffset: { width: 0, height: 6 }, elevation: 6,
  },
  option: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingVertical: 10 },
  kind: { borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2 },
});
