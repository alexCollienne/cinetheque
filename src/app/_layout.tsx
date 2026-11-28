import { BebasNeue_400Regular } from '@expo-google-fonts/bebas-neue';
import { Inter_400Regular, Inter_700Bold, useFonts } from '@expo-google-fonts/inter';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { LibraryProvider } from '../library';
import { colors, fonts } from '../theme';

export default function RootLayout() {
  const [loaded] = useFonts({ BebasNeue_400Regular, Inter_400Regular, Inter_700Bold });
  if (!loaded) return null;

  return (
    <LibraryProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.paper },
          headerTitleStyle: { fontFamily: fonts.title, fontSize: 26, color: colors.ink },
          headerTintColor: colors.ink,
          headerShadowVisible: false,
          contentStyle: { backgroundColor: colors.paper },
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
