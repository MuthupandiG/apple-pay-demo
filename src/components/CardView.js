import React from 'react';
import { StyleSheet, Text, View, Image, ImageBackground } from 'react-native';
import { radius } from '../theme';

/** Full card visual. */
export default function CardView({ card }) {
  // return (
  //   <View style={[styles.card, { backgroundColor: card.color }]}>
  //     <View style={styles.top}>
  //       <Text style={styles.network}>{card.network}</Text>
  //       {card.provisioned && (
  //         <View style={styles.badge}>
  //           <Text style={styles.badgeText}>In Apple Wallet</Text>
  //         </View>
  //       )}
  //     </View>
  //     <View>
  //       <Text style={styles.name}>{card.name}</Text>
  //       <Text style={styles.number}>**** **** **** {card.last4}</Text>
  //     </View>
  //   </View>
  // );
  return (
    <ImageBackground
      source={card.thumbnail}
      resizeMode="cover"
      style={[styles.card, !card.thumbnail && { backgroundColor: card.color }]}
      imageStyle={styles.image}
    >
      <View style={styles.details}>
        <Text style={styles.name}>{card.name}</Text>
        <Text style={styles.number}>**** **** **** {card.last4}</Text>
      </View>

      {/* {card.provisioned && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>In Apple Wallet</Text>
        </View>
      )} */}
    </ImageBackground>
  );
}

/** Small card thumbnail used in lists and the payment card picker. */
export function CardChip({ card, style }) {
  return (
    <View style={[styles.chip, { backgroundColor: card.color }, style]}>
      {/* <Text style={styles.chipText}>{card.network.slice(0, 4).toUpperCase()}</Text> */}
      <Image
        source={card.thumbnail}
        style={styles.thumbnail}
        resizeMode="cover"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    aspectRatio: 1.686, // standard card ratio, so the artwork is never stretched
    borderRadius: radius.lg,
    overflow: 'hidden',
    paddingTop: 10,
    paddingLeft: 20,
  },
  image: { borderRadius: radius.lg },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  network: { color: '#FFFFFFB3', fontSize: 15, fontWeight: '700' },
  badge: { backgroundColor: '#FFFFFF2E', borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4 },
  badgeText: { color: '#FFFFFF', fontSize: 12, fontWeight: '600' },
  name: { color: '#FFFFFF', fontSize: 18, fontWeight: '600' },
  number: { color: '#FFFFFFCC', fontSize: 15, marginTop: 4, letterSpacing: 1 },
  chip: { width: 52, height: 34, borderRadius: 7, alignItems: 'center', justifyContent: 'center' },
  chipText: { color: '#FFFFFFCC', fontSize: 9, fontWeight: '800', letterSpacing: 0.5 },
  thumbnail: {
    width: 64,          // Standard 1.586:1 card ratio (64 x 40)
    height: 40,
    borderRadius: 6,
    backgroundColor: '#1A1F71', // Fallback color while loading
  },
});
