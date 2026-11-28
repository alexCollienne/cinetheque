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
        <Pressable accessibilityLabel="Scanner un code-barres" hitSlop={8}>
          <MaterialCommunityIcons name="barcode-scan" size={26} color={colors.ink} />
        </Pressable>
      </Link>
      <Link href="/search" asChild>
        <Pressable accessibilityLabel="Rechercher un film" hitSlop={8}>
          <Feather name="search" size={24} color={colors.ink} />
        </Pressable>
      </Link>
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: colors.paper, borderBottomWidth: 3, borderBottomColor: colors.ink },
        headerTitleStyle: { fontFamily: fonts.title, fontSize: 30, color: colors.ink },
        headerShadowVisible: false,
        headerRight: HeaderActions,
        sceneStyle: { backgroundColor: colors.paper },
        tabBarStyle: { backgroundColor: colors.ink, borderTopWidth: 0 },
        tabBarActiveTintColor: colors.mustard,
        tabBarInactiveTintColor: colors.paper,
        tabBarLabelStyle: { fontFamily: fonts.bold, fontSize: 11 },
      }}
    >
      <Tabs.Screen name="index" options={tab('Vidéothèque', 'film')} />
      <Tabs.Screen name="watchlist" options={tab('À voir', 'eye')} />
      <Tabs.Screen name="wishlist" options={tab('Souhaits', 'heart')} />
      <Tabs.Screen name="trailers" options={{ ...tab('Bandes-annonces', 'play-circle'), tabBarLabel: 'Annonces' }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', gap: 20, marginRight: 16 },
});
