import React, { useMemo, useState } from 'react';
import { SafeAreaView, StatusBar } from 'react-native';
import useBankData from './src/hooks/useBankData';
import CardDetailScreen from './src/screens/CardDetailScreen';
import DashboardScreen from './src/screens/DashboardScreen';
import MerchantScreen from './src/screens/MerchantScreen';
import ProvisioningScreen from './src/screens/ProvisioningScreen';
import { colors } from './src/theme';

/** Screen registry: add a new screen here and navigate with nav.push('name', params). */
const SCREENS = {
  dashboard: DashboardScreen,
  cardDetail: CardDetailScreen,
  provisioning: ProvisioningScreen,
  merchant: MerchantScreen,
};

export default function App() {
  const data = useBankData();
  const [stack, setStack] = useState([{ name: 'dashboard', params: {} }]);

  // Minimal stack navigator (no extra dependency). Swap for React Navigation when needed.
  const nav = useMemo(
    () => ({
      push: (name, params = {}) => setStack((s) => [...s, { name, params }]),
      pop: () => setStack((s) => (s.length > 1 ? s.slice(0, -1) : s)),
      popToTop: () => setStack((s) => [s[0]]),
    }),
    [],
  );

  const { name, params } = stack[stack.length - 1];
  const Screen = SCREENS[name];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg, paddingTop: StatusBar.currentHeight || 0 }}>
      <StatusBar barStyle="dark-content" />
      <Screen key={stack.length + name} data={data} nav={nav} {...params} />
    </SafeAreaView>
  );
}
