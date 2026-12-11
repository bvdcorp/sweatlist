// Class page: three scores, tags, best instructors, friends who went.
import { router, useLocalSearchParams } from 'expo-router';
import { Alert, Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { copy } from '../../src/copy';
import { FRIEND_SCORES, categoryLabel, friendScoreFor, getClass, getFriend, getInstructor, getStudio } from '../../src/data';
import { myScore } from '../../src/logic/selectors';
import { toggleWant, useAppState } from '../../src/state/store';
import { colors, radius } from '../../src/theme';
import { Avatar, Btn, IconBtn, RankRow, T, Tag } from '../../src/ui';

export default function ClassPage() {
  const { id = '' } = useLocalSearchParams<{ id: string }>();
  const s = useAppState();
  const cls = getClass(id);
  if (!cls) return null;

  const studio = getStudio(cls.studioId);
  const mine = myScore(s, 'class', id);
  const friends = friendScoreFor(id);
  const saved = s.wantToTry.includes(id);
  const instructors = cls.instructorIds
    .map((iid) => getInstructor(iid))
    .filter((i) => i !== undefined)
    .sort((a, b) => (myScore(s, 'instructor', b.id) ?? b.community) - (myScore(s, 'instructor', a.id) ?? a.community));
  const friendIds = Object.keys(FRIEND_SCORES[id] ?? {});
  const tags = Object.entries(cls.tags).sort((a, b) => b[1] - a[1]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['bottom']}>
      <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
        <SafeAreaView edges={['top']} style={{ backgroundColor: colors.blush, borderBottomLeftRadius: 32, borderBottomRightRadius: 32 }}>
          <View style={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 22, gap: 14 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <IconBtn name="chevron-back" label={copy.common.back} onPress={() => router.back()} bg={colors.white} />
            </View>
            <View style={{ gap: 2 }}>
              <View style={{ alignSelf: 'flex-start', backgroundColor: colors.primary, borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 4 }}>
                <T w={800} size={12} color={colors.white}>
                  {categoryLabel(cls.category)}
                </T>
              </View>
              <T w={900} size={28} style={{ marginTop: 6 }}>
                {cls.name}
              </T>
              <T w={700} color={colors.mute}>
                {studio?.name} · {studio?.neighborhood} · {cls.minutes} min
              </T>
            </View>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <ScoreBox value={mine !== null ? mine.toFixed(1) : '–'} label={mine !== null ? copy.classPage.yours : copy.classPage.notRanked} />
              <ScoreBox value={friends ? friends.avg.toFixed(1) : '–'} label={copy.classPage.friends(friends?.count ?? 0)} strong />
              <ScoreBox value={cls.community.score.toFixed(1)} label={copy.classPage.everyone(cls.community.count)} />
            </View>
          </View>
        </SafeAreaView>

        <View style={{ paddingHorizontal: 20, paddingTop: 18, gap: 18 }}>
          <View style={{ gap: 8 }}>
            <T w={900} size={17}>
              {copy.classPage.say}
            </T>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {tags.map(([t, n]) => (
                <Tag key={t} label={`${t} · ${n}`} />
              ))}
            </View>
          </View>

          <View>
            <T w={900} size={17}>
              {copy.classPage.bestInstructors}
            </T>
            {instructors.map((i, idx) => (
              <RankRow
                key={i.id}
                name={i.name}
                meta={i.specialty}
                score={myScore(s, 'instructor', i.id) ?? i.community}
                onPress={() => router.push(`/instructor/${i.id}`)}
                last={idx === instructors.length - 1}
              />
            ))}
          </View>

          {friendIds.length ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <View style={{ flexDirection: 'row' }}>
                {friendIds.slice(0, 3).map((fid, i) => (
                  <View key={fid} style={{ marginLeft: i === 0 ? 0 : -10, borderWidth: 2, borderColor: colors.white, borderRadius: 18 }}>
                    <Avatar initials={getFriend(fid)?.initials ?? '?'} size={32} />
                  </View>
                ))}
              </View>
              <T w={700} size={14} color={colors.mute} style={{ flex: 1 }}>
                {copy.classPage.friendsWent(
                  friendIds.slice(0, 2).map((f) => getFriend(f)?.name).join(', '),
                  Math.max(0, friendIds.length - 2),
                )}
              </T>
            </View>
          ) : null}

          <Pressable
            accessibilityRole="button"
            onPress={() => router.push({ pathname: '/rank', params: { kind: 'class', id } })}
            style={{ alignSelf: 'center', minHeight: 44, justifyContent: 'center' }}
          >
            <T w={800} color={colors.primary}>
              {copy.classPage.rankIt}
            </T>
          </Pressable>
        </View>
      </ScrollView>

      <View style={{ flexDirection: 'row', gap: 10, paddingHorizontal: 20, paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.border }}>
        <Btn
          label={saved ? copy.classPage.saved : copy.classPage.want}
          icon={saved ? 'bookmark' : 'bookmark-outline'}
          kind="outline"
          onPress={() => toggleWant(id)}
        />
        <Btn label={copy.classPage.book} icon="calendar-outline" onPress={() => Alert.alert(copy.classPage.bookTitle, copy.classPage.bookBody)} />
      </View>
    </SafeAreaView>
  );
}

function ScoreBox({ value, label, strong }: { value: string; label: string; strong?: boolean }) {
  return (
    <View style={{ flex: 1, backgroundColor: strong ? colors.primary : colors.white, borderRadius: 18, paddingVertical: 12, paddingHorizontal: 6, alignItems: 'center' }}>
      <T w={900} size={26} color={strong ? colors.white : colors.primary}>
        {value}
      </T>
      <T w={800} size={12} color={strong ? colors.white : colors.ink} lines={1}>
        {label}
      </T>
    </View>
  );
}
