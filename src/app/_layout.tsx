import { InstrumentSans_400Regular, InstrumentSans_600SemiBold } from '@expo-google-fonts/instrument-sans';
import { Unbounded_700Bold, useFonts } from '@expo-google-fonts/unbounded';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { LibraryProvider } from '../library';
import { colors, fonts } from '../theme';

export default function RootLayout() {
  const [loaded] = useFonts({ Unbounded_700Bold, InstrumentSans_400Regular, InstrumentSans_600SemiBold });
  if (!loaded) return null;

  return (
    <LibraryProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.blue },
          headerTitleStyle: { fontFamily: fonts.display, fontSize: 18, color: colors.white },
          headerTintColor: colors.white,
          headerShadowVisible: false,
          contentStyle: { backgroundColor: colors.blue },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false, title: 'Cinéthèque' }} />
        <Stack.Screen name="movie/[id]" options={{ title: '' }} />
        <Stack.Screen name="search" options={{ title: 'Rechercher' }} />
        <Stack.Screen name="scan" options={{ title: 'Scanner' }} />
      </Stack>
    </LibraryProvider>
  );
}
