import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import ApiLog from '../components/ApiLog';
import Button from '../components/Button';
import Header from '../components/Header';
import PaySheet from '../payment/PaySheet';
import { colors, formatMoney, radius, spacing } from '../theme';

const AMOUNT_PRESETS = [42.5, 899, 6000, 20000];
const MERCHANT = 'XYZ Super Market';

/** Demo checkout. `cardId` (optional) pre-selects a Wallet card in the pay sheet. */
export default function MerchantScreen({ data, nav, cardId }) {
  const [amount, setAmount] = useState(AMOUNT_PRESETS[0]);
  const [sheetOpen, setSheetOpen] = useState(false);

  return (
    <View style={styles.flex}>
      <Header title={MERCHANT} onBack={nav.pop} />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.panel}>
          <Text style={styles.h}>Your basket</Text>
          <Text style={styles.muted}>Coffee beans, oat milk, sourdough</Text>
          <Text style={[styles.h, styles.total]}>{formatMoney(amount)}</Text>
        </View>

        <Text style={styles.muted}>Pick an amount. Large amounts trigger declines for some cards.</Text>
        <View style={styles.presets}>
          {AMOUNT_PRESETS.map((a) => (
            <Button
              key={a}
              variant={a === amount ? 'primary' : 'ghost'}
              title={'$' + a}
              onPress={() => setAmount(a)}
              style={styles.preset}
            />
          ))}
        </View>

        <Button variant="dark" title="Pay with Apple Pay" onPress={() => setSheetOpen(true)} />
        <ApiLog log={data.log} />
      </ScrollView>

      <PaySheet
        visible={sheetOpen}
        walletCards={data.walletCards}
        initialCardId={cardId || data.defaultCardId}
        defaultCardId={data.defaultCardId}
        amount={amount}
        merchant={MERCHANT}
        onClose={() => setSheetOpen(false)}
        onResult={data.refresh}
        onAddCard={() => {
          setSheetOpen(false);
          nav.pop();
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: spacing.md + 4, paddingBottom: 40 },
  panel: { backgroundColor: colors.surface, borderRadius: radius.md, padding: 18, marginBottom: 14, gap: 4 },
  h: { fontSize: 18, fontWeight: '700', color: colors.ink },
  total: { marginTop: 12 },
  muted: { fontSize: 14, color: colors.muted },
  presets: { flexDirection: 'row', gap: 8, marginVertical: 12 },
  preset: { flex: 1, height: 42, paddingHorizontal: 4 },
});
