import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Button from '../components/Button';
import CardView from '../components/CardView';
import Header from '../components/Header';
import StatusPill from '../components/StatusPill';
import { colors, formatDateTime, formatMoney, radius, spacing } from '../theme';

const Row = ({ label, value }) => (
  <View style={styles.row}>
    <Text style={styles.muted}>{label}</Text>
    <Text style={styles.value}>{value}</Text>
  </View>
);

/** Card detail: info, Add to Apple Wallet entry point, default-card control, card activity. */
export default function CardDetailScreen({ data, nav, cardId }) {
  const card = data.cards.find((c) => c.id === cardId);
  if (!card) return null;

  const blocked = card.status !== 'active';
  const isDefault = data.defaultCardId === card.id;
  const cardTxns = data.txns.filter((t) => t.cardId === card.id).slice(0, 5);

  return (
    <View style={styles.flex}>
      <Header title={card.name} onBack={nav.pop} />
      <ScrollView contentContainerStyle={styles.content}>
        <CardView card={card} />

        {/* Wallet status / call to action */}
        <View style={styles.panel}>
          {card.provisioned ? (
            <>
              <StatusPill label="In Apple Wallet" tone="success" />
              <Text style={styles.body}>This card is ready to pay with Apple Pay on this device.</Text>
              {isDefault ? (
                <StatusPill label="Default Apple Pay card" tone="neutral" />
              ) : (
                <Button
                  variant="secondary"
                  title="Make default for Apple Pay"
                  onPress={() => data.setDefaultCardId(card.id)}
                />
              )}
              <Button title="Pay with this card" onPress={() => nav.push('merchant', { cardId: card.id })} />
            </>
          ) : (
            <>
              <Text style={styles.panelTitle}>Pay with Apple Pay</Text>
              <Text style={styles.body}>
                {blocked
                  ? 'This card is blocked, so it can’t be added to Apple Wallet.'
                  : 'Add this card to Apple Wallet to pay in stores and apps. It takes about a minute.'}
              </Text>
              <Button
                variant="dark"
                title="Add to Apple Wallet"
                disabled={blocked}
                onPress={() => nav.push('provisioning', { cardId: card.id })}
              />
            </>
          )}
        </View>

        <Text style={styles.section}>Card details</Text>
        <View style={styles.panel}>
          <Row label="Type" value={`${card.network} ${card.type}`} />
          <Row label="Status" value={blocked ? 'Blocked' : 'Active'} />
          <Row label="Available" value={formatMoney(card.balance)} />
          <Row label="Card limit" value={formatMoney(card.limit)} />
        </View>

        <Text style={styles.section}>Recent activity</Text>
        {cardTxns.length === 0 && <Text style={styles.muted}>No activity on this card yet.</Text>}
        {cardTxns.map((t) => (
          <View key={t.id} style={styles.row}>
            <View>
              <Text style={styles.value}>{t.merchant}</Text>
              <Text style={styles.muted}>{formatDateTime(t.ts)}</Text>
            </View>
            <Text style={[styles.value, t.status === 'declined' && { color: colors.danger }]}>
              {t.status === 'declined' ? 'Declined' : '-' + formatMoney(t.amount)}
            </Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: spacing.md + 4, paddingBottom: 40 },
  panel: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    marginTop: spacing.md,
    gap: 12,
  },
  panelTitle: { fontSize: 18, fontWeight: '700', color: colors.ink },
  body: { fontSize: 15, color: colors.muted, lineHeight: 22 },
  section: { fontSize: 18, fontWeight: '700', color: colors.ink, marginTop: 24, marginBottom: 4 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 6 },
  muted: { fontSize: 14, color: colors.muted },
  value: { fontSize: 15, fontWeight: '600', color: colors.ink },
});
