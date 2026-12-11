// Recap: the shareable card that drives creator/UGC growth.
import { router } from 'expo-router';
import { Alert, ScrollView, Share, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { copy } from '../src/copy';
import { CATEGORIES, getClass, getStudio } from '../src/data';
import { flatten } from '../src/logic/ranking';
import { RECAP_TITLES, allRankedClasses, favoriteInstructor, homeStats, topCategory } from '../src/logic/selectors';
import { useAppState } from '../src/state/store';
import { colors, radius } from '../src/theme';
import { Avatar, Btn, IconBtn, T } from '../src/ui';

export default function Recap() {
  const s = useAppState();
  const stats = homeStats(s);
  const top3 = allRankedClasses(s).slice(0, 3);
  const fav = favoriteInstructor(s);
  const cat = topCategory(s);
  const title = cat ? RECAP_TITLES[cat] : 'Just getting started';
  const cats = CATEGORIES.filter((c) => flatten(s.classRanks[c.id]).length > 0).length;
  const first = top3[0] ? getClass(top3[0].id)?.name ?? '' : '';

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.blush }} edges={['top', 'bottom']}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 8 }}>
        <IconBtn name="close" label={copy.common.close} onPress={() => router.back()} bg={colors.white} />
        <T w={800} size={16}>
          {copy.recap.title}
        </T>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 16 }}>
        <View style={{ backgroundColor: colors.primary, borderRadius: 28, padding: 22, gap: 16 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <T w={900} size={20} color={colors.white}>
              {copy.brand}
            </T>
          </View>
          <View>
            <T w={700} color={colors.white} style={{ opacity: 0.9 }}>
              {copy.recap.month(s.name)}
            </T>
            <T w={900} size={30} color={colors.white} style={{ lineHeight: 34 }}>
              {title}
            </T>
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Box value={String(stats.classes)} label={copy.recap.classes} />
            <Box value={String(stats.studios)} label={copy.recap.studios} />
            <Box value={String(cats)} label={copy.recap.categories} />
          </View>
          <View style={{ backgroundColor: colors.white, borderRadius: radius.card, paddingHorizontal: 14, paddingVertical: 6 }}>
            <T w={900} size={12} color={colors.deep} style={{ textTransform: 'uppercase', letterSpacing: 1, paddingTop: 8, paddingBottom: 2 }}>
              {copy.recap.top3}
            </T>
            {top3.map((r, i) => {
              const c = getClass(r.id);
              return (
                <View
                  key={r.id}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, borderBottomWidth: i < top3.length - 1 ? 1 : 0, borderBottomColor: colors.border }}
                >
                  <T w={900} size={16} color={colors.primary} style={{ width: 16 }}>
                    {i + 1}
                  </T>
                  <View style={{ flex: 1 }}>
                    <T w={800}>{c?.name}</T>
                    <T size={12} color={colors.mute}>
                      {getStudio(c?.studioId ?? '')?.name}
                    </T>
                  </View>
                  <T w={900} size={16} color={colors.primary}>
                    {r.score.toFixed(1)}
                  </T>
                </View>
              );
            })}
          </View>
          {fav?.instructor ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Avatar initials={fav.instructor.initials} />
              <View>
                <T w={700} size={12} color={colors.white} style={{ opacity: 0.9 }}>
                  {copy.recap.favInstructor}
                </T>
                <T w={900} size={16} color={colors.white}>
                  {fav.instructor.name} · {fav.score.toFixed(1)}
                </T>
              </View>
            </View>
          ) : null}
        </View>
      </ScrollView>

      <View style={{ flexDirection: 'row', gap: 10, paddingHorizontal: 20, paddingTop: 8, paddingBottom: 8 }}>
        <Btn label={copy.recap.save} kind="outline" onPress={() => Alert.alert(copy.recap.saveTitle, copy.recap.saveBody)} />
        <Btn label={copy.recap.share} icon="share-outline" onPress={() => Share.share({ message: copy.recap.shareText(title, first) })} />
      </View>
    </SafeAreaView>
  );
}

function Box({ value, label }: { value: string; label: string }) {
  return (
    <View style={{ flex: 1, backgroundColor: 'rgba(255,255,255,0.16)', borderRadius: 16, padding: 10, alignItems: 'center' }}>
      <T w={900} size={24} color={colors.white}>
        {value}
      </T>
      <T w={700} size={12} color={colors.white}>
        {label}
      </T>
    </View>
  );
}
