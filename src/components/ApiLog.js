import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { radius } from '../theme';

/** Collapsible live view of mock issuer API calls (handy when presenting). */
export default function ApiLog({ log }) {
  const [open, setOpen] = useState(false);
  return (
    <View style={styles.box}>
      <Pressable onPress={() => setOpen(!open)} style={styles.head}>
        <Text style={styles.title}>Issuer API traffic ({log.length})</Text>
        <Text style={styles.title}>{open ? 'Hide' : 'Show'}</Text>
      </Pressable>
      {open && (
        <ScrollView style={styles.list} nestedScrollEnabled>
          {log.length === 0 && <Text style={styles.row}>No calls yet.</Text>}
          {log.map((e) => (
            <Text key={e.id} style={[styles.row, e.status >= 400 && styles.err]}>
              {e.method} {e.path} {e.status} {e.ms}ms
            </Text>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { backgroundColor: '#0C1B2E', borderRadius: radius.md, padding: 14, marginTop: 24 },
  head: { flexDirection: 'row', justifyContent: 'space-between' },
  title: { color: '#FFFFFF', fontWeight: '700' },
  list: { maxHeight: 170, marginTop: 10 },
  row: { color: '#9FE3C6', fontSize: 12, fontFamily: 'Courier', marginBottom: 3 },
  err: { color: '#FF9C9C' },
});
