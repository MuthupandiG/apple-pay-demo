import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import ApiLog from '../components/ApiLog';
import Button from '../components/Button';
import { CardChip } from '../components/CardView';
import WelcomeBanner from '../components/WelcomeBanner';
import StatusPill from '../components/StatusPill';
import { colors, formatDateTime, formatMoney, radius, spacing } from '../theme';

function cardStatus(card) {
  if (card.status !== 'active') return { label: 'Blocked', tone: 'danger' };
  if (card.provisioned) return { label: 'In Apple Wallet', tone: 'success' };
  return { label: 'Not in Wallet', tone: 'neutral' };
}

function CardRow({ card, onPress }) {
  const status = cardStatus(card);
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.cardRow, pressed && styles.pressed]}>
      <CardChip card={card} />
      <View style={styles.cardInfo}>
        <Text style={styles.cardName}>{card.name}</Text>
        <Text style={styles.muted}>
          **** **** **** {card.last4}
        </Text>
        <StatusPill label={status.label} tone={status.tone} />
      </View>
      <View style={styles.cardRight}>
        <Text style={styles.balance}>{formatMoney(card.balance)}</Text>
        <Text style={styles.chevron}>›</Text>
      </View>
    </Pressable>
  );
}

export default function DashboardScreen({ data, nav }) {
  const { cards, txns, walletCards, log } = data;
  return (
    <ScrollView contentContainerStyle={styles.content}>
      {/* <Text style={styles.title}>Good morning, Alex</Text>
      <Text style={styles.muted}>
        {cards.length} Linked cards · {walletCards.length} in Apple Wallet
      </Text> */}
      <WelcomeBanner
        name="Alex"
        subtitle={`${cards.length} linked cards · ${walletCards.length} in Apple Wallet`}
        style={styles.banner}
      />

      <Text style={styles.section}>Linked cards</Text>
      {cards.map((card) => (
        <CardRow key={card.id} card={card} onPress={() => nav.push('cardDetail', { cardId: card.id })} />
      ))}

      <Button title="Try a purchase" onPress={() => nav.push('merchant')} style={styles.cta} />

      <Text style={styles.section}>Recent activity</Text>
      {txns.slice(0, 6).map((t) => (
        <View key={t.id} style={styles.txn}>
          <View>
            <Text style={styles.cardName}>{t.merchant}</Text>
            <Text style={styles.muted}>{formatDateTime(t.ts)}</Text>
          </View>
          <Text style={[styles.cardName, t.status === 'declined' && { color: colors.danger }]}>
            {t.status === 'declined' ? 'Declined' : '-' + formatMoney(t.amount)}
          </Text>
        </View>
      ))}

      <ApiLog log={log} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.md + 4, paddingBottom: 40 },
  title: { fontSize: 28, fontWeight: '800', color: colors.ink },
  muted: { fontSize: 14, color: colors.muted },
  section: { fontSize: 18, fontWeight: '700', color: colors.ink, marginTop: 26, marginBottom: 10 },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: 14,
    marginBottom: 10,
  },
  pressed: { opacity: 0.7 },
  cardInfo: { flex: 1, marginLeft: 14, gap: 3 },
  cardName: { fontSize: 15, fontWeight: '600', color: colors.ink },
  cardRight: { alignItems: 'flex-end' },
  balance: { fontSize: 15, fontWeight: '700', color: colors.ink },
  chevron: { fontSize: 22, color: colors.muted },
  cta: { marginTop: 8 },
  txn: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  banner: { marginHorizontal: -20, marginTop: -20, marginBottom: 4, paddingTop: 48 },
});
