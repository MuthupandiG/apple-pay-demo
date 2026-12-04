import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';

/** Horizontal stepper. `current` is the active index; pass steps.length when everything is done. */
export default function Stepper({ steps, current }) {
  return (
    <View style={styles.row}>
      {steps.map((label, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <View key={label} style={styles.item}>
            <View style={styles.track}>
              <View style={[styles.line, i === 0 && styles.hidden, i <= current && styles.lineOn]} />
              <View style={[styles.dot, (done || active) && styles.dotOn, done && styles.dotDone]}>
                <Text
                  style={[styles.dotText, (done || active) && styles.dotTextOn, done && styles.dotTextDone]}
                >
                  {done ? '✓' : i + 1}
                </Text>
              </View>
              <View
                style={[styles.line, i === steps.length - 1 && styles.hidden, i < current && styles.lineOn]}
              />
            </View>
            <Text style={[styles.label, (active || done) && styles.labelOn]}>{label}</Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
  item: { flex: 1, alignItems: 'center' },
  track: { flexDirection: 'row', alignItems: 'center', width: '100%' },
  line: { flex: 1, height: 2, backgroundColor: colors.line },
  lineOn: { backgroundColor: colors.brand },
  hidden: { opacity: 0 },
  dot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotOn: { borderColor: colors.brand },
  dotDone: { backgroundColor: colors.brand },
  dotText: { fontSize: 12, fontWeight: '700', color: colors.muted },
  dotTextOn: { color: colors.brand },
  dotTextDone: { color: '#FFFFFF' },
  label: { marginTop: 6, fontSize: 12, color: colors.muted },
  labelOn: { color: colors.ink, fontWeight: '600' },
});
