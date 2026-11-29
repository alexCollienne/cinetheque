import Feather from '@expo/vector-icons/Feather';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Link, Tabs } from 'expo-router';
import type { ComponentProps } from 'react';
import { type ColorValue, Pressable, StyleSheet, View } from 'react-native';

import { colors, fonts } from '../../theme';

const tab = (title: string, icon: ComponentProps<typeof Feather>['name']) => ({
  title,
  tabBarIcon: ({ color }: { color: ColorValue }) => <Feather name={icon} size={22} color={color as string} />,
});

function HeaderActions() {
  return (
    <View style={styles.actions}>
      <Link href="/scan" asChild>
        <Pressable accessibilityLabel="Scanner un code-barres" hitSlop={8} style={styles.action}>
          <MaterialCommunityIcons name="barcode-scan" size={22} color={colors.white} />
        </Pressable>
      </Link>
      <Link href="/search" asChild>
        <Pressable accessibilityLabel="Rechercher un film" hitSlop={8} style={styles.action}>
          <Feather name="search" size={20} color={colors.white} />
        </Pressable>
      </Link>
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: colors.blue, height: 96 },
        headerTitleAlign: 'left',
        headerTitleStyle: { fontFamily: fonts.display, fontSize: 24, color: colors.white },
        headerShadowVisible: false,
        headerRight: HeaderActions,
        sceneStyle: { backgroundColor: colors.blue },
        tabBarStyle: { backgroundColor: colors.deep, borderTopWidth: 0, height: 64, paddingTop: 6 },
        tabBarActiveTintColor: colors.popcorn,
        tabBarInactiveTintColor: colors.haze,
        tabBarLabelStyle: { fontFamily: fonts.medium, fontSize: 11 },
      }}
    >
      <Tabs.Screen name="index" options={tab('Vidéothèque', 'film')} />
      <Tabs.Screen name="watchlist" options={tab('À voir', 'eye')} />
      <Tabs.Screen name="wishlist" options={tab('Souhaits', 'heart')} />
      <Tabs.Screen name="releases" options={tab('Sorties', 'calendar')} />
      <Tabs.Screen name="trailers" options={{ ...tab('Bandes-annonces', 'play-circle'), tabBarLabel: 'Annonces' }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', gap: 10, marginRight: 16 },
  action: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.deep,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
