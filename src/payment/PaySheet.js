import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import Button from '../components/Button';
import { request } from '../api/mockApi';
import { colors, formatMoney } from '../theme';
import CardPicker from './CardPicker';

const FACE_ID_MS = 2200; // simulated Face ID scan duration

/** Simulated Apple Pay sheet. Phases: review -> faceid -> authorising -> approved | declined. */
export default function PaySheet({
  visible,
  walletCards,
  initialCardId,
  defaultCardId,
  amount,
  merchant,
  onClose,
  onResult,
  onAddCard,
}) {
  const [phase, setPhase] = useState('review');
  const [selectedId, setSelectedId] = useState(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [result, setResult] = useState(null);
  const pulse = useRef(new Animated.Value(0)).current;

  const card = walletCards.find((c) => c.id === selectedId);

  // Reset every time the sheet opens.
  useEffect(() => {
    if (!visible) return;
    setPhase('review');
    setResult(null);
    setPickerOpen(false);
    setSelectedId(
      walletCards.some((c) => c.id === initialCardId) ? initialCardId : (walletCards[0]?.id ?? null),
    );
  }, [visible]);

  // Face ID animation + simulated successful match.
  useEffect(() => {
    if (phase !== 'faceid') return undefined;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 600, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: 600, useNativeDriver: true }),
      ]),
    );
    loop.start();
    const timer = setTimeout(authorise, FACE_ID_MS);
    return () => {
      loop.stop();
      clearTimeout(timer);
    };
  }, [phase]);

  const authorise = async () => {
    setPhase('authorising');
    // Real flow: the Secure Element returns a one-time cryptogram bound to the token and amount.
    const cryptogram = 'CRY-' + Math.random().toString(36).slice(2, 10).toUpperCase();
    try {
      const response = await request('POST', '/payments/authorize', {
        cardId: card.id,
        amount,
        merchant,
        cryptogram,
      });
      setResult(response);
      setPhase(response.status === 'approved' ? 'approved' : 'declined');
    } catch (e) {
      setResult({ message: e.message });
      setPhase('declined');
    }
  };

  const finish = () => {
    onResult?.();
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.top}>
            <Text style={styles.brand}>Apple Pay</Text>
            {phase === 'review' && (
              <Pressable onPress={onClose}>
                <Text style={styles.cancel}>Cancel</Text>
              </Pressable>
            )}
          </View>

          <View style={styles.row}>
            <Text style={styles.k}>Merchant</Text>
            <Text style={styles.v}>{merchant}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.k}>Total</Text>
            <Text style={[styles.v, styles.total]}>{formatMoney(amount)}</Text>
          </View>

          {phase === 'review' && (
            <>
              <CardPicker
                cards={walletCards}
                selectedId={selectedId}
                defaultCardId={defaultCardId}
                amount={amount}
                open={pickerOpen}
                onToggle={() => setPickerOpen(true)}
                onSelect={(id) => {
                  setSelectedId(id);
                  setPickerOpen(false);
                }}
                onAddCard={onAddCard}
              />
              <Button
                variant="dark"
                title="Pay with Face ID"
                disabled={!card}
                onPress={() => setPhase('faceid')}
                style={styles.cta}
              />
            </>
          )}

          {phase !== 'review' && card && (
            <View style={styles.row}>
              <Text style={styles.k}>Card</Text>
              <Text style={styles.v}>
                {card.name} •••• {card.last4}
              </Text>
            </View>
          )}

          {phase === 'faceid' && (
            <View style={styles.center}>
              <Animated.View
                style={[
                  styles.face,
                  {
                    opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.35, 1] }),
                    transform: [
                      { scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.94, 1.06] }) },
                    ],
                  },
                ]}
              >
                <Text style={styles.faceGlyph}>◉</Text>
              </Animated.View>
              <Text style={styles.msg}>Look at your phone to confirm</Text>
            </View>
          )}

          {phase === 'authorising' && (
            <View style={styles.center}>
              <ActivityIndicator size="large" />
              <Text style={styles.msg}>Authorising with your bank…</Text>
            </View>
          )}

          {phase === 'approved' && (
            <View style={styles.center}>
              <Text style={[styles.big, { color: colors.success }]}>✓ Done</Text>
              <Text style={styles.msg}>
                Auth code {result.authCode} · risk {result.riskScore}
              </Text>
              <Button title="Close" onPress={finish} style={styles.stretch} />
            </View>
          )}

          {phase === 'declined' && (
            <View style={styles.center}>
              <Text style={[styles.big, { color: colors.danger }]}>Payment declined</Text>
              <Text style={styles.msg}>{result?.message || result?.reason}</Text>
              <Button variant="ghost" title="Close" onPress={finish} style={styles.stretch} />
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: '#00000088', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 22,
    paddingBottom: 36,
    minHeight: 380,
  },
  top: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  brand: { fontSize: 22, fontWeight: '700' },
  cancel: { color: colors.muted },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  k: { color: colors.muted, fontSize: 15 },
  v: { color: colors.ink, fontSize: 15, fontWeight: '600' },
  total: { fontSize: 20, fontWeight: '800' },
  cta: { marginTop: 12 },
  center: { alignItems: 'center', paddingTop: 26 },
  face: {
    width: 84,
    height: 84,
    borderRadius: 24,
    borderWidth: 3,
    borderColor: colors.brand,
    alignItems: 'center',
    justifyContent: 'center',
  },
  faceGlyph: { fontSize: 34 },
  msg: { color: colors.muted, marginTop: 14, fontSize: 15 },
  big: { fontSize: 26, fontWeight: '800' },
  stretch: { alignSelf: 'stretch', marginTop: 16 },
});
