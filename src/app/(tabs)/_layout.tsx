import Feather from '@expo/vector-icons/Feather';
import { Tabs } from 'expo-router';
import type { ComponentProps } from 'react';
import type { ColorValue } from 'react-native';

import { colors, fonts } from '../../theme';

const tab = (title: string, icon: ComponentProps<typeof Feather>['name']) => ({
  title,
  tabBarIcon: ({ color }: { color: ColorValue }) => <Feather name={icon} size={22} color={color as string} />,
});

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: colors.paper, borderBottomWidth: 3, borderBottomColor: colors.ink },
        headerTitleStyle: { fontFamily: fonts.title, fontSize: 30, color: colors.ink },
        headerShadowVisible: false,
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
    </Tabs>
  );
}
