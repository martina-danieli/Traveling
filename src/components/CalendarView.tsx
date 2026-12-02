// Month calendar with circular day cells (full size and mini).
// Each day circle can show: neutral friend fill, friend count badge,
// and a 3px ring for the user's own trip (colored by certainty).
import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme';
import type { Trip } from '../types';
import { monthGrid, monthLabel, todayISO, WEEKDAYS, type YM } from '../lib/dates';
import { countLabel, dayInfo } from '../lib/calendar';

interface Props {
  ym: YM;
  myTrips: Trip[];
  friendTrips: Trip[];
  /** Mini mode: smaller cells, no count badges, no nav. */
  mini?: boolean;
  onPrev?: () => void;
  onNext?: () => void;
  onToday?: () => void;
  onDayPress?: (iso: string) => void;
  selectedDay?: string | null;
}

export function MonthCalendar({ ym, myTrips, friendTrips, mini, onPrev, onNext, onToday, onDayPress, selectedDay }: Props) {
  const c = useTheme();
  const rows = useMemo(() => monthGrid(ym), [ym]);
  const today = todayISO();
  const size = mini ? 26 : 40;

  return (
    <View>
      <View style={[styles.head, mini && { marginBottom: 4 }]}>
        {onPrev ? (
          <Pressable onPress={onPrev} accessibilityRole="button" accessibilityLabel="Previous month" hitSlop={8} style={styles.nav}>
            <Ionicons name="chevron-back" size={22} color={c.primary} />
          </Pressable>
        ) : null}
        <Pressable onPress={onToday} disabled={!onToday} style={{ flex: 1 }} accessibilityLabel={onToday ? 'Jump to current month' : undefined}>
          <Text style={[styles.month, { color: c.text, fontSize: mini ? 14 : 18, textAlign: onPrev ? 'center' : 'left' }]}>{monthLabel(ym)}</Text>
        </Pressable>
        {onNext ? (
          <Pressable onPress={onNext} accessibilityRole="button" accessibilityLabel="Next month" hitSlop={8} style={styles.nav}>
            <Ionicons name="chevron-forward" size={22} color={c.primary} />
          </Pressable>
        ) : null}
      </View>
      <View style={styles.row}>
        {WEEKDAYS.map((w, i) => (
          <Text key={i} style={[styles.weekday, { color: c.muted, fontSize: mini ? 10 : 12 }]}>{w}</Text>
        ))}
      </View>
      {rows.map((week, wi) => (
        <View key={wi} style={styles.row}>
          {week.map((day, di) => (
            <View key={di} style={[styles.cellWrap, { height: mini ? size + 4 : size + 16 }]}>
              {day ? (
                <DayCell
                  day={day}
                  size={size}
                  mini={mini}
                  today={day === today}
                  selected={day === selectedDay}
                  info={dayInfo(day, myTrips, friendTrips)}
                  onPress={onDayPress ? () => onDayPress(day) : undefined}
                />
              ) : null}
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}

function DayCell({
  day, size, mini, today, selected, info, onPress,
}: {
  day: string; size: number; mini?: boolean; today: boolean; selected: boolean;
  info: ReturnType<typeof dayInfo>; onPress?: () => void;
}) {
  const c = useTheme();
  const dayNum = Number(day.slice(8));
  const ringColor = info.ring ? c.ring[info.ring] : null;
  const ringWidth = mini ? 2 : 3;
  const label = [
    day,
    info.friendCount ? `${info.friendCount} friend${info.friendCount > 1 ? 's' : ''} travelling` : '',
    info.ring ? `your trip (${info.ring})` : '',
    today ? 'today' : '',
  ].filter(Boolean).join(', ');

  return (
    <Pressable onPress={onPress} disabled={!onPress} accessibilityLabel={label} style={{ alignItems: 'center' }}>
      <View
        style={{
          width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center',
          backgroundColor: info.friendCount ? c.friendFill : 'transparent',
          borderWidth: ringColor ? ringWidth : today ? 2 : selected ? 1.5 : 0,
          borderColor: ringColor ?? (today ? c.primary : c.muted),
        }}
      >
        {/* Today + own trip: purple inner ring inside the certainty ring. */}
        {today && ringColor ? (
          <View style={{ position: 'absolute', top: 1, left: 1, right: 1, bottom: 1, borderRadius: size, borderWidth: 1.5, borderColor: c.primary }} />
        ) : null}
        <Text
          style={{
            color: today ? c.primary : c.text,
            fontWeight: today || info.ring ? '800' : info.friendCount ? '600' : '400',
            fontSize: mini ? 11 : 14,
            lineHeight: mini ? 13 : 16,
          }}
        >
          {dayNum}
        </Text>
        {!mini && info.friendCount ? (
          <Text style={{ color: c.muted, fontSize: 9, fontWeight: '800', lineHeight: 10 }}>{countLabel(info.friendCount)}</Text>
        ) : null}
      </View>
    </Pressable>
  );
}

/** Legend: friend fill + the three ring colors. */
export function Legend() {
  const c = useTheme();
  const ring = (color: string) => (
    <View style={{ width: 14, height: 14, borderRadius: 7, borderWidth: 3, borderColor: color }} />
  );
  const items: [React.ReactNode, string][] = [
    [<View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: c.friendFill }} />, 'Friends here'],
    [ring(c.ring.confirmed), 'Confirmed'],
    [ring(c.ring.likely), 'Likely'],
    [ring(c.ring.tentative), 'Maybe'],
  ];
  return (
    <View style={styles.legend}>
      {items.map(([swatch, text]) => (
        <View key={text} style={styles.legendItem}>
          {swatch}
          <Text style={{ color: c.muted, fontSize: 12 }}>{text}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  nav: { padding: 6 },
  month: { fontWeight: '800' },
  row: { flexDirection: 'row' },
  weekday: { flex: 1, textAlign: 'center', fontWeight: '700', marginBottom: 4 },
  cellWrap: { flex: 1, alignItems: 'center', justifyContent: 'flex-start' },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, marginTop: 10, justifyContent: 'center' },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
});
