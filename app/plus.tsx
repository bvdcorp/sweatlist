// Sweatlist Plus paywall. UI only: no payments until RevenueCat is added.
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { copy } from '../src/copy';
import { colors, radius } from '../src/theme';
import { Btn, Icon, IconBtn, T } from '../src/ui';

type Plan = 'annual' | 'monthly';

export default function Plus() {
  const [plan, setPlan] = useState<Plan>('annual');
  const chosen = copy.plus[plan];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 16, gap: 18 }}>
        <IconBtn name="close" label={copy.common.close} onPress={() => router.back()} />

        <View style={{ gap: 6 }}>
          <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="sparkles" size={26} color={colors.white} />
          </View>
          <T w={900} size={30} style={{ marginTop: 8 }}>
            {copy.plus.title}
          </T>
          <T color={colors.mute}>{copy.plus.sub}</T>
        </View>

        <View style={{ gap: 10 }}>
          {copy.plus.features.map((f) => (
            <View key={f.title} style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
              <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: colors.blush, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="checkmark" size={16} />
              </View>
              <View style={{ flex: 1 }}>
                <T w={900}>{f.title}</T>
                <T size={13} color={colors.mute}>
                  {f.body}
                </T>
              </View>
            </View>
          ))}
        </View>

        <View style={{ gap: 10 }}>
          {(['annual', 'monthly'] as Plan[]).map((p) => {
            const on = plan === p;
            const info = copy.plus[p];
            return (
              <Pressable
                key={p}
                accessibilityRole="radio"
                accessibilityState={{ selected: on }}
                onPress={() => setPlan(p)}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  minHeight: 64,
                  paddingHorizontal: 18,
                  borderRadius: radius.card,
                  borderWidth: 2,
                  borderColor: on ? colors.primary : colors.border,
                  backgroundColor: on ? colors.blush : colors.white,
                }}
              >
                <View>
                  <T w={900} size={16}>
                    {info.name}
                  </T>
                  <T size={13} color={colors.mute}>
                    {info.sub}
                  </T>
                </View>
                <T w={900} size={17}>
                  {info.price}
                </T>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      <View style={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 8, gap: 8 }}>
        <View style={{ flexDirection: 'row' }}>
          <Btn label={copy.plus.cta} onPress={() => Alert.alert(copy.plus.demoTitle, copy.plus.demoBody)} />
        </View>
        <T size={12} color={colors.mute} style={{ textAlign: 'center' }}>
          {chosen.after}
        </T>
      </View>
    </SafeAreaView>
  );
}
