import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import ActivityPanel from '../components/ActivityPanel';
import Button from '../components/Button';
import CardView from '../components/CardView';
import Header from '../components/Header';
import Stepper from '../components/Stepper';
import useActivity from '../hooks/useActivity';
import { request } from '../api/mockApi';
import { colors, radius, spacing } from '../theme';

/** Stepper labels, in order. A stage below maps onto one of these. */
const STEPS = ['Eligibility', 'Terms', 'Verify', 'Add card'];
const STAGE_INDEX = { eligibility: 0, terms: 1, verify: 2, add: 3, done: STEPS.length, error: 0 };

/** Background tasks shown to the user while each call runs. Edit copy/actors here. */
const ACTIVITY = {
  eligibility: [
    { actor: 'Your app', label: 'Sending a card reference to your bank' },
    { actor: 'Issuer', label: 'Checking card status and Apple Wallet eligibility' },
    { actor: 'Issuer', label: 'Deciding what extra verification is needed' },
  ],
  prepare: [
    { actor: 'Issuer', label: 'Encrypting the card details for Apple Pay' },
    { actor: 'Issuer', label: 'Sending a one-time code by SMS' },
  ],
  activate: [
    { actor: 'Issuer', label: 'Checking the one-time code' },
    { actor: 'Apple Pay', label: 'Requesting a device token (not your card number)' },
    { actor: 'Secure Element', label: 'Storing the token securely on this device' },
    { actor: 'Issuer', label: 'Activating the token for payments' },
  ],
};

/** Mock "Add to Apple Wallet" journey (stand-in for PKAddPaymentPassViewController + issuer extension). */
export default function ProvisioningScreen({ data, nav, cardId }) {
  const card = data.cards.find((c) => c.id === cardId);
  const { tasks, run } = useActivity();

  const [stage, setStage] = useState('eligibility');
  const [busy, setBusy] = useState(true);
  const [info, setInfo] = useState(null);
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [token, setToken] = useState(null);

  // Stage 1: eligibility check runs automatically on entry.
  useEffect(() => {
    run(ACTIVITY.eligibility, () => request('POST', '/provisioning/eligibility', { cardId }))
      .then((result) => {
        if (!result.eligible) {
          setError(result.reason);
          setStage('error');
        } else {
          setInfo(result);
          setStage('terms');
        }
      })
      .catch((e) => {
        setError(e.message);
        setStage('error');
      })
      .finally(() => setBusy(false));
  }, []);

  // Stage 2 -> 3: accept terms; issuer prepares payload and sends the OTP.
  const acceptTerms = async () => {
    setBusy(true);
    try {
      const result = await run(ACTIVITY.prepare, () => request('POST', '/provisioning/start', { cardId }));
      setInfo((prev) => ({ ...prev, ...result }));
      setStage('verify');
    } catch (e) {
      setError(e.message);
      setStage('error');
    } finally {
      setBusy(false);
    }
  };

  // Stage 3 -> 4: verify the OTP; token is created and stored.
  const verifyOtp = async () => {
    setBusy(true);
    setError('');
    setStage('add');
    try {
      const result = await run(ACTIVITY.activate, () =>
        request('POST', '/provisioning/verify', { cardId, otp }),
      );
      setToken(result);
      setStage('done');
      data.refresh();
    } catch (e) {
      setError(e.message); // wrong code: go back to the Verify step
      setStage('verify');
    } finally {
      setBusy(false);
    }
  };

  const leave = () => {
    data.refresh();
    nav.pop();
  };

  return (
    <View style={styles.flex}>
      <Header title="Add to Apple Wallet" onBack={stage === 'add' || busy ? null : leave} />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Stepper steps={STEPS} current={STAGE_INDEX[stage]} />
        <View style={styles.cardWrap}>
          <CardView card={card} />
        </View>

        {/* Step content */}
        <View style={styles.panel}>
          {stage === 'eligibility' && <Text style={styles.body}>Checking that this card can be added…</Text>}

          {stage === 'terms' && !busy && (
            <>
              <Text style={styles.h}>Your bank approved this card</Text>
              <Text style={styles.body}>
                {info.terms}. By continuing, Apple Pay will create a secure token for this device. Your real
                card number is not shared with merchants.
              </Text>
              <Button title="Agree and continue" onPress={acceptTerms} />
            </>
          )}
          {stage === 'terms' && busy && <Text style={styles.body}>Preparing your card…</Text>}

          {stage === 'verify' && (
            <>
              <Text style={styles.h}>Verify it’s you</Text>
              <Text style={styles.body}>
                Enter the 6-digit code sent to {info.otpSentTo}. Demo code: 123456
              </Text>
              <TextInput
                value={otp}
                onChangeText={setOtp}
                keyboardType="number-pad"
                maxLength={6}
                placeholder="000000"
                placeholderTextColor={colors.line}
                style={styles.input}
              />
              {!!error && <Text style={styles.error}>{error}</Text>}
              <Button title="Verify and add card" onPress={verifyOtp} disabled={otp.length < 6} />
            </>
          )}

          {stage === 'add' && <Text style={styles.body}>Adding your card to Apple Wallet…</Text>}

          {stage === 'done' && (
            <>
              <Text style={[styles.h, { color: colors.success }]}>Card added to Apple Wallet</Text>
              <Text style={styles.body}>
                Token {token.tokenRef} is active. Your device account number ends in {token.dpanLast4}.
              </Text>
              <Button title="Done" onPress={leave} />
            </>
          )}

          {stage === 'error' && (
            <>
              <Text style={[styles.h, { color: colors.danger }]}>Couldn’t add this card</Text>
              <Text style={styles.body}>{error}</Text>
              <Button variant="ghost" title="Back to card" onPress={leave} />
            </>
          )}
        </View>

        <ActivityPanel tasks={tasks} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: spacing.md + 4, paddingBottom: 40 },
  cardWrap: { marginTop: 20, transform: [{ scale: 0.86 }], marginVertical: -12 },
  panel: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    marginTop: 16,
    gap: 12,
  },
  h: { fontSize: 20, fontWeight: '700', color: colors.ink },
  body: { fontSize: 15, color: colors.muted, lineHeight: 22 },
  error: { color: colors.danger, fontSize: 14 },
  input: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.sm,
    height: 54,
    fontSize: 24,
    letterSpacing: 8,
    textAlign: 'center',
    color: colors.ink,
  },
});
