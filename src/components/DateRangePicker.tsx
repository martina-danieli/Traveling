// Tap-to-pick date range: first tap = from, second tap = to.
// Works the same on web and iPhone (no native date picker needed).
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme';
import { currentYM, monthGrid, monthLabel, shiftYM, todayISO, WEEKDAYS, ymOf, type YM } from '../lib/dates';

export function DateRangePicker({
  start, end, onChange,
}: {
  start: string | null;
  end: string | null;
  onChange: (start: string | null, end: string | null) => void;
}) {
  const c = useTheme();
  const [ym, setYm] = useState<YM>(() => (start ? ymOf(start) : currentYM()));
  const rows = useMemo(() => monthGrid(ym), [ym]);
  const today = todayISO();
  const atCurrent = ym.year === currentYM().year && ym.month === currentYM().month;

  const pick = (day: string) => {
    if (!start || (start && end)) onChange(day, null);
    else if (day < start) onChange(day, start);
    else onChange(start, day);
  };

  return (
    <View>
      <View style={styles.head}>
        <Pressable onPress={() => setYm(shiftYM(ym, -1))} disabled={atCurrent} accessibilityLabel="Previous month" hitSlop={8} style={{ padding: 6, opacity: atCurrent ? 0.3 : 1 }}>
          <Ionicons name="chevron-back" size={20} color={c.primary} />
        </Pressable>
        <Text style={{ flex: 1, textAlign: 'center', color: c.text, fontWeight: '800', fontSize: 16 }}>{monthLabel(ym)}</Text>
        <Pressable onPress={() => setYm(shiftYM(ym, 1))} accessibilityLabel="Next month" hitSlop={8} style={{ padding: 6 }}>
          <Ionicons name="chevron-forward" size={20} color={c.primary} />
        </Pressable>
      </View>
      <View style={styles.row}>
        {WEEKDAYS.map((w, i) => <Text key={i} style={[styles.wd, { color: c.muted }]}>{w}</Text>)}
      </View>
      {rows.map((week, wi) => (
        <View key={wi} style={styles.row}>
          {week.map((day, di) => {
            if (!day) return <View key={di} style={styles.cell} />;
            const past = day < today;
            const isEdge = day === start || day === end;
            const inRange = start && end && day > start && day < end;
            return (
              <View key={di} style={styles.cell}>
                {inRange || (isEdge && start && end && start !== end) ? (
                  <View
                    style={[
                      styles.band,
                      { backgroundColor: c.primarySoft },
                      day === start && { left: '50%' },
                      day === end && { right: '50%' },
                    ]}
                  />
                ) : null}
                <Pressable
                  onPress={() => pick(day)}
                  disabled={past}
                  accessibilityLabel={day}
                  accessibilityState={{ selected: isEdge, disabled: past }}
                  style={[styles.day, isEdge && { backgroundColor: c.primary }, day === today && !isEdge && { borderWidth: 1.5, borderColor: c.primary }]}
                >
                  <Text style={{ color: isEdge ? c.onPrimary : past ? c.border : c.text, fontWeight: isEdge ? '800' : '500' }}>{Number(day.slice(8))}</Text>
                </Pressable>
              </View>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  row: { flexDirection: 'row' },
  wd: { flex: 1, textAlign: 'center', fontSize: 12, fontWeight: '700', marginBottom: 4 },
  cell: { flex: 1, height: 40, alignItems: 'center', justifyContent: 'center' },
  band: { position: 'absolute', left: 0, right: 0, top: 4, bottom: 4 },
  day: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
});
