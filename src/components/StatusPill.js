import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';

const TONES = {
  success: { bg: colors.successSoft, fg: colors.success },
  danger: { bg: colors.dangerSoft, fg: colors.danger },
  neutral: { bg: colors.bg, fg: colors.muted },
  warn: { bg: colors.warnSoft, fg: colors.warn },
};

export default function StatusPill({ label, tone = 'neutral' }) {
  return (
    <View style={[styles.pill, { backgroundColor: TONES[tone].bg }]}>
      <Text style={[styles.text, { color: TONES[tone].fg }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: { borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4, alignSelf: 'flex-start' },
  text: { fontSize: 12, fontWeight: '700' },
});
