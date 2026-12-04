import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

/** Time-based greeting, so "Good morning" isn't shown at night. */
const getGreeting = (date = new Date()) => {
  const hour = date.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
};

/** Full-width gradient greeting banner. Tweak GRADIENT to match your brand. */
const GRADIENT = ['#09115a', '#090150', '#4A8FF0'];

export default function WelcomeBanner({ name, subtitle, style }) {
  return (
    <LinearGradient
      colors={GRADIENT}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.banner, style]}
    >
      {/* Soft decorative curves, like in your reference */}
      <View pointerEvents="none" style={styles.circleLarge} />
      <View pointerEvents="none" style={styles.circleSmall} />

      <Text style={styles.greeting}>
        {getGreeting()}, {name}
      </Text>
      {!!subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  banner: {
    paddingHorizontal: 20,
    paddingTop: 28,
    paddingBottom: 32,
    // borderBottomLeftRadius: 28,
    // borderBottomRightRadius: 28,
    overflow: 'hidden', // clips the decorative circles
  },
  circleLarge: {
    position: 'absolute',
    width: 320,
    height: 320,
    borderRadius: 160,
    right: -110,
    bottom: -190,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  circleSmall: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    left: -60,
    top: -90,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  greeting: { color: '#FFFFFF', fontSize: 26, fontWeight: '800' },
  subtitle: { color: 'rgba(255,255,255,0.85)', fontSize: 15, marginTop: 6 },
});