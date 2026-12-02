// Small shared building blocks: cards, tags, avatars, buttons, layout.
import React from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { CERTAINTY_LABEL, CERTAINTY_SHORT, HAIRLINE, RADIUS, useTheme } from '../theme';
import type { Certainty, Profile } from '../types';
import { useStore } from '../data/store';

export const MAX_WIDTH = 560;

/** Scrollable page with a big title, centered and width-limited on desktop. */
export function Screen({
  title, subtitle, right, children, scroll = true, contentStyle,
}: {
  title?: string; subtitle?: string; right?: React.ReactNode; children: React.ReactNode;
  scroll?: boolean; contentStyle?: StyleProp<ViewStyle>;
}) {
  const c = useTheme();
  const insets = useSafeAreaInsets();
  const inner = (
    <View style={[styles.page, contentStyle]}>
      {title ? (
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.title, { color: c.text }]} accessibilityRole="header">{title}</Text>
            {subtitle ? <Text style={[styles.subtitle, { color: c.muted }]}>{subtitle}</Text> : null}
          </View>
          {right}
        </View>
      ) : null}
      {children}
    </View>
  );
  return (
    <View style={{ flex: 1, backgroundColor: c.bg, paddingTop: insets.top }}>
      {scroll ? (
        <ScrollView contentContainerStyle={{ paddingBottom: 110 }} keyboardShouldPersistTaps="handled">{inner}</ScrollView>
      ) : inner}
    </View>
  );
}

export function Card({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const c = useTheme();
  return <View style={[styles.card, { backgroundColor: c.card, borderColor: c.border }, style]}>{children}</View>;
}

export function CertaintyTag({ certainty, short = false }: { certainty: Certainty; short?: boolean }) {
  const c = useTheme();
  const t = c.tag[certainty];
  return (
    <View style={[styles.pill, { backgroundColor: t.bg }]}>
      <Text style={[styles.pillText, { color: t.fg }]}>{short ? CERTAINTY_SHORT[certainty] : CERTAINTY_LABEL[certainty]}</Text>
    </View>
  );
}

export function Pill({ children, tone = 'neutral', style }: { children: React.ReactNode; tone?: 'neutral' | 'primary'; style?: StyleProp<ViewStyle> }) {
  const c = useTheme();
  const primary = tone === 'primary';
  return (
    <View style={[styles.pill, { backgroundColor: primary ? c.primarySoft : c.cardAlt, borderWidth: primary ? 1 : 0, borderColor: c.primaryBorder }, style]}>
      <Text style={[styles.pillText, { color: primary ? c.primary : c.muted }]}>{children}</Text>
    </View>
  );
}

/** Go to a person's profile: your own tab, or a friend's page. */
export function openProfile(id: string, meId: string) {
  if (id === meId) router.navigate('/profile');
  else router.push({ pathname: '/friend/[id]', params: { id } });
}

export function Avatar({ profile, size = 40, pressable = true }: { profile: Profile; size?: number; pressable?: boolean }) {
  const { me } = useStore();
  const c = useTheme();
  const color = profile.avatarColor;
  const circle = (
    <View
      style={{
        width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center',
        backgroundColor: color + (c.dark ? '40' : '22'), borderWidth: 1, borderColor: color + '55',
      }}
    >
      <Text style={{ color: c.dark ? lighten(color) : color, fontWeight: '700', fontSize: size * 0.36 }}>{profile.initials}</Text>
    </View>
  );
  if (!pressable) return circle;
  return (
    <Pressable onPress={() => openProfile(profile.id, me.id)} accessibilityRole="link" accessibilityLabel={`Open ${profile.name}'s profile`} hitSlop={4}>
      {circle}
    </Pressable>
  );
}

/** Tappable name that opens the profile. */
export function NameLink({ profile, style }: { profile: Profile; style?: StyleProp<TextStyle> }) {
  const { me } = useStore();
  const c = useTheme();
  return (
    <Text
      onPress={() => openProfile(profile.id, me.id)}
      accessibilityRole="link"
      style={[{ color: c.text, fontWeight: '700' }, style]}
    >
      {profile.id === me.id ? 'You' : profile.name}
    </Text>
  );
}

function lighten(hex: string): string {
  const n = parseInt(hex.slice(1), 16);
  const mix = (v: number) => Math.round(v + (255 - v) * 0.45);
  const r = mix((n >> 16) & 255), g = mix((n >> 8) & 255), b = mix(n & 255);
  return `rgb(${r},${g},${b})`;
}

export function Button({
  label, onPress, variant = 'primary', icon, disabled, style, small,
}: {
  label: string; onPress: () => void; variant?: 'primary' | 'soft' | 'ghost' | 'danger';
  icon?: React.ReactNode; disabled?: boolean; style?: StyleProp<ViewStyle>; small?: boolean;
}) {
  const c = useTheme();
  const bg = { primary: c.primary, soft: c.primarySoft, ghost: 'transparent', danger: 'transparent' }[variant];
  const fg = { primary: c.onPrimary, soft: c.primary, ghost: c.text, danger: c.danger }[variant];
  const border = { primary: c.primary, soft: c.primaryBorder, ghost: c.border, danger: c.danger }[variant];
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.btn, small && styles.btnSmall,
        { backgroundColor: bg, borderColor: border, opacity: disabled ? 0.5 : pressed ? 0.85 : 1 },
        style,
      ]}
    >
      {icon}
      <Text style={{ color: fg, fontWeight: '700', fontSize: small ? 13 : 15 }}>{label}</Text>
    </Pressable>
  );
}

/** Segmented control (used for the calendar's three tabs). */
export function Segmented<T extends string>({ value, options, onChange }: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void }) {
  const c = useTheme();
  return (
    <View style={[styles.segment, { backgroundColor: c.cardAlt }]} accessibilityRole="tablist">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <Pressable
            key={o.value}
            onPress={() => onChange(o.value)}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            style={[styles.segmentItem, active && { backgroundColor: c.card, borderColor: c.primaryBorder, borderWidth: 1 }]}
          >
            <Text style={{ color: active ? c.primary : c.muted, fontWeight: '700', fontSize: 13 }} numberOfLines={1}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function SectionTitle({ children, right }: { children: React.ReactNode; right?: React.ReactNode }) {
  const c = useTheme();
  return (
    <View style={styles.sectionTitle}>
      <Text style={{ color: c.muted, fontWeight: '700', fontSize: 13, letterSpacing: 0.4, textTransform: 'uppercase' }}>{children}</Text>
      {right}
    </View>
  );
}

export function Divider() {
  const c = useTheme();
  return <View style={{ height: HAIRLINE * 2, backgroundColor: c.border, marginVertical: 14 }} />;
}

export function EmptyState({ emoji, title, text, action }: { emoji: string; title: string; text?: string; action?: React.ReactNode }) {
  const c = useTheme();
  return (
    <View style={{ alignItems: 'center', paddingVertical: 32, paddingHorizontal: 16, gap: 8 }}>
      <Text style={{ fontSize: 40 }}>{emoji}</Text>
      <Text style={{ color: c.text, fontWeight: '700', fontSize: 16, textAlign: 'center' }}>{title}</Text>
      {text ? <Text style={{ color: c.muted, textAlign: 'center' }}>{text}</Text> : null}
      {action}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center', paddingHorizontal: 16, paddingTop: 12 },
  header: { flexDirection: 'row', alignItems: 'flex-end', marginBottom: 14, gap: 12 },
  title: { fontSize: 30, fontWeight: '800', letterSpacing: -0.5 },
  subtitle: { fontSize: 14, marginTop: 2 },
  card: { borderRadius: RADIUS, borderWidth: HAIRLINE, padding: 14 },
  pill: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3, alignSelf: 'flex-start' },
  pillText: { fontSize: 12, fontWeight: '700' },
  btn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    borderRadius: 999, borderWidth: 1, paddingHorizontal: 18, paddingVertical: 12,
    ...(Platform.OS === 'web' ? { cursor: 'pointer' as any } : null),
  },
  btnSmall: { paddingHorizontal: 12, paddingVertical: 6 },
  segment: { flexDirection: 'row', borderRadius: 999, padding: 3, gap: 2 },
  segmentItem: { flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: 'transparent' },
  sectionTitle: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 20, marginBottom: 10 },
});
