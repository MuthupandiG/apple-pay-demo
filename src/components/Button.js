import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { colors, radius } from '../theme';

const VARIANTS = {
  primary: { backgroundColor: colors.brand, color: '#FFFFFF' },
  dark: { backgroundColor: '#000000', color: '#FFFFFF' },
  secondary: { backgroundColor: colors.brandSoft, color: colors.brand },
  ghost: { backgroundColor: 'transparent', color: colors.ink, borderWidth: 1, borderColor: colors.line },
};

export default function Button({ title, onPress, variant = 'primary', disabled, style }) {
  const { color, ...box } = VARIANTS[variant];
  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.base, box, (pressed || disabled) && styles.dim, style]}
    >
      <Text style={[styles.label, { color }]}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    height: 52,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
  },
  label: { fontSize: 17, fontWeight: '600' },
  dim: { opacity: 0.55 },
});
