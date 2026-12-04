import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { colors, radius } from '../theme';

function StatusIcon({ status }) {
  if (status === 'running') return <ActivityIndicator size="small" color={colors.brand} />;
  if (status === 'done') return <Text style={[styles.icon, styles.done]}>✓</Text>;
  if (status === 'failed') return <Text style={[styles.icon, styles.failed]}>✕</Text>;
  return <View style={styles.pending} />;
}

/** "What's happening behind the scenes": list of {actor, label, status} tasks. */
export default function ActivityPanel({ tasks, title = 'Behind the scenes' }) {
  if (!tasks.length) return null;
  return (
    <View style={styles.panel}>
      <Text style={styles.title}>{title}</Text>
      {tasks.map((task, i) => (
        <View key={i} style={styles.row}>
          <View style={styles.iconBox}>
            <StatusIcon status={task.status} />
          </View>
          <View style={styles.text}>
            <Text style={[styles.label, task.status === 'pending' && styles.muted]}>{task.label}</Text>
            <Text style={styles.actor}>{task.actor}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: 16,
    marginTop: 16,
    borderWidth: 1,
    borderColor: colors.line,
  },
  title: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.muted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 10,
  },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 6 },
  iconBox: { width: 28, alignItems: 'center' },
  icon: { fontSize: 16, fontWeight: '800' },
  done: { color: colors.success },
  failed: { color: colors.danger },
  pending: { width: 12, height: 12, borderRadius: 6, borderWidth: 2, borderColor: colors.line },
  text: { flex: 1, marginLeft: 6 },
  label: { fontSize: 15, color: colors.ink },
  muted: { color: colors.muted },
  actor: { fontSize: 12, color: colors.muted, marginTop: 1 },
});
