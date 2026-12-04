import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { CardChip } from '../components/CardView';
import { colors, formatMoney, radius } from '../theme';

/** Returns a short warning if this card would likely be declined for `amount`, else null. */
export function payWarning(card, amount) {
  if (amount > card.limit) return `Over card limit (${formatMoney(card.limit)})`;
  if (amount > card.balance) return `Only ${formatMoney(card.balance)} available`;
  return null;
}

function CardOption({ card, amount, selected, isDefault, onPress }) {
  const warning = payWarning(card, amount);
  return (
    <Pressable onPress={onPress} style={[styles.option, selected && styles.optionSelected]}>
      <CardChip card={card} />
      <View style={styles.info}>
        <Text style={styles.name}>
          {card.name} {isDefault && <Text style={styles.tag}>· Default</Text>}
        </Text>
        <Text style={warning ? styles.warn : styles.muted}>
          {warning || `${card.network} •••• ${card.last4}`}
        </Text>
      </View>
      <View style={[styles.radio, selected && styles.radioOn]}>
        {selected && <View style={styles.radioDot} />}
      </View>
    </Pressable>
  );
}

/**
 * Collapsed: shows the selected card with "Change". Expanded: lists every Wallet card with
 * default marker and a warning when the card likely can't cover the amount. Scales to many cards.
 */
export default function CardPicker({
  cards,
  selectedId,
  defaultCardId,
  amount,
  open,
  onToggle,
  onSelect,
  onAddCard,
}) {
  const selected = cards.find((c) => c.id === selectedId);

  if (!selected) {
    return (
      <Pressable onPress={onAddCard} style={styles.empty}>
        <Text style={styles.name}>No card in Apple Wallet</Text>
        <Text style={styles.link}>Add a card</Text>
      </Pressable>
    );
  }

  if (!open) {
    return (
      <Pressable onPress={cards.length > 1 ? onToggle : undefined} style={styles.collapsed}>
        <CardChip card={selected} />
        <View style={styles.info}>
          <Text style={styles.name}>{selected.name}</Text>
          <Text style={payWarning(selected, amount) ? styles.warn : styles.muted}>
            {payWarning(selected, amount) || `**** **** **** ${selected.last4}`}
          </Text>
        </View>
        {cards.length > 1 && <Text style={styles.link}>Change ({cards.length})</Text>}
      </Pressable>
    );
  }

  return (
    <View style={styles.list}>
      <Text style={styles.listTitle}>Choose a card</Text>
      {cards.map((card) => (
        <CardOption
          key={card.id}
          card={card}
          amount={amount}
          selected={card.id === selectedId}
          isDefault={card.id === defaultCardId}
          onPress={() => onSelect(card.id)}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  collapsed: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
  list: { paddingVertical: 8, gap: 8 },
  listTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.muted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.line,
  },
  optionSelected: { borderColor: colors.brand, backgroundColor: colors.brandSoft },
  info: { flex: 1, marginLeft: 12 },
  name: { fontSize: 15, fontWeight: '600', color: colors.ink },
  tag: { color: colors.muted, fontWeight: '500' },
  muted: { fontSize: 13, color: colors.muted },
  warn: { fontSize: 13, color: colors.warn, fontWeight: '600' },
  link: { color: colors.brand, fontWeight: '600' },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOn: { borderColor: colors.brand },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.brand },
  empty: { paddingVertical: 14, flexDirection: 'row', justifyContent: 'space-between' },
});
