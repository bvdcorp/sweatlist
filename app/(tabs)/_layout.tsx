import { Tabs, router } from 'expo-router';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { copy } from '../../src/copy';
import { colors } from '../../src/theme';
import { Icon, T, type IconName } from '../../src/ui';

type BottomTabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];

const TABS: Record<string, { label: string; icon: IconName; iconOn: IconName }> = {
  index: { label: copy.tabs.home, icon: 'home-outline', iconOn: 'home' },
  discover: { label: copy.tabs.discover, icon: 'compass-outline', iconOn: 'compass' },
  saved: { label: copy.tabs.saved, icon: 'bookmark-outline', iconOn: 'bookmark' },
  you: { label: copy.tabs.you, icon: 'person-outline', iconOn: 'person' },
};

/** Four tabs with the big pink "rank" button in the middle. */
function TabBar({ state, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const items = state.routes.map((route, index) => {
    const meta = TABS[route.name];
    if (!meta) return null;
    const on = state.index === index;
    return (
      <Pressable
        key={route.key}
        accessibilityRole="tab"
        accessibilityState={{ selected: on }}
        onPress={() => {
          if (!on) navigateToTab(route.key);
        }}
        style={st.item}
      >
        <Icon name={on ? meta.iconOn : meta.icon} size={24} color={on ? colors.primary : colors.mute} />
        <T w={on ? 800 : 700} size={11} color={on ? colors.primary : colors.mute}>
          {meta.label}
        </T>
      </Pressable>
    );
  });

  const center = (
    <View key="rank" style={st.item}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={copy.tabs.rank}
        onPress={() => router.push('/rank')}
        style={({ pressed }) => [st.plus, pressed && { transform: [{ scale: 0.95 }] }]}
      >
        <Icon name="add" size={30} color={colors.white} />
      </Pressable>
    </View>
  );

  return (
    <View style={[st.bar, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      {items.slice(0, 2)}
      {center}
      {items.slice(2)}
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <TabBar {...props} />}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="discover" />
      <Tabs.Screen name="saved" />
      <Tabs.Screen name="you" />
    </Tabs>
  );
}

const st = StyleSheet.create({
  bar: { flexDirection: 'row', backgroundColor: colors.white, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 8 },
  item: { flex: 1, alignItems: 'center', gap: 3, minHeight: 44 },
  plus: {
    width: 58,
    height: 58,
    borderRadius: 29,
    marginTop: -24,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.primary,
    shadowOpacity: 0.35,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
  },
});
