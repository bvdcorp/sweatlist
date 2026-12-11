// You: your lists by category, your recap, and a demo reset.
import { router } from 'expo-router';
import { Alert, Pressable, View } from 'react-native';

import { copy } from '../../src/copy';
import { CATEGORIES, getClass, getStudio } from '../../src/data';
import { flatten } from '../../src/logic/ranking';
import { homeStats } from '../../src/logic/selectors';
import { resetDemo, useAppState } from '../../src/state/store';
import { colors, radius } from '../../src/theme';
import { Avatar, Btn, RankRow, Screen, SectionTitle, T } from '../../src/ui';

export default function You() {
  const s = useAppState();
  const stats = homeStats(s);

  const confirmReset = () =>
    Alert.alert(copy.you.resetTitle, copy.you.resetBody, [
      { text: copy.you.cancel, style: 'cancel' },
      { text: copy.you.confirm, style: 'destructive', onPress: resetDemo },
    ]);

  return (
    <Screen>
      <View style={{ alignItems: 'center', gap: 6 }}>
        <Avatar initials={s.name.slice(0, 2).toUpperCase()} size={84} strong />
        <T w={900} size={24}>
          {s.name}
        </T>
        <T w={700} color={colors.mute}>
          {stats.classes} {copy.home.classes} · {stats.studios} {copy.home.studios}
        </T>
      </View>

      <Btn label={copy.you.recap} icon="sparkles" onPress={() => router.push('/recap')} style={{ flex: 0 }} />

      <SectionTitle>{copy.you.lists}</SectionTitle>
      {CATEGORIES.map((c) => {
        const flat = flatten(s.classRanks[c.id]);
        if (flat.length === 0) return null;
        return (
          <View key={c.id} style={{ borderWidth: 1, borderColor: colors.border, borderRadius: radius.card, paddingHorizontal: 10, paddingTop: 10 }}>
            <T w={900} size={13} color={colors.deep} style={{ textTransform: 'uppercase', letterSpacing: 1, paddingHorizontal: 4 }}>
              {c.label}
            </T>
            {flat.map((r, i) => {
              const cls = getClass(r.id);
              return (
                <RankRow
                  key={r.id}
                  rank={i + 1}
                  name={cls?.name ?? r.id}
                  meta={getStudio(cls?.studioId ?? '')?.name}
                  score={r.score}
                  onPress={() => router.push(`/class/${r.id}`)}
                  last={i === flat.length - 1}
                />
              );
            })}
          </View>
        );
      })}

      <Pressable accessibilityRole="button" onPress={confirmReset} style={{ alignSelf: 'center', minHeight: 44, justifyContent: 'center' }}>
        <T w={700} color={colors.mute}>
          {copy.you.reset}
        </T>
      </Pressable>
    </Screen>
  );
}
