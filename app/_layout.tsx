// Import each weight on its own so only these four fonts ship in the app.
import { Nunito_600SemiBold } from '@expo-google-fonts/nunito/600SemiBold';
import { Nunito_700Bold } from '@expo-google-fonts/nunito/700Bold';
import { Nunito_800ExtraBold } from '@expo-google-fonts/nunito/800ExtraBold';
import { Nunito_900Black } from '@expo-google-fonts/nunito/900Black';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { View } from 'react-native';

import { hydrate, useAppState, useHydrated } from '../src/state/store';
import { colors } from '../src/theme';

export default function RootLayout() {
  const ready = useHydrated();
  const { welcomed } = useAppState();
  const [fontsLoaded] = useFonts({ Nunito_600SemiBold, Nunito_700Bold, Nunito_800ExtraBold, Nunito_900Black });

  useEffect(() => {
    hydrate();
  }, []);

  // Plain white screen for the split second fonts and saved data load.
  if (!ready || !fontsLoaded) return <View style={{ flex: 1, backgroundColor: colors.bg }} />;

  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
        {/* First open shows the welcome page; after that, the app. */}
        <Stack.Protected guard={!welcomed}>
          <Stack.Screen name="welcome" />
        </Stack.Protected>
        <Stack.Protected guard={welcomed}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="rank" options={{ presentation: 'fullScreenModal' }} />
          <Stack.Screen name="score" options={{ presentation: 'fullScreenModal', gestureEnabled: false }} />
          <Stack.Screen name="recap" options={{ presentation: 'modal' }} />
          <Stack.Screen name="plus" options={{ presentation: 'modal' }} />
          <Stack.Screen name="class/[id]" />
          <Stack.Screen name="instructor/[id]" />
        </Stack.Protected>
      </Stack>
    </>
  );
}
