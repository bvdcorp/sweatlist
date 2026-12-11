// Score: the result of ranking, out of 10, and where it landed in your list.
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, Share, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { copy } from '../src/copy';
import { TAGS, categoryLabel, getClass, getInstructor, getStudio } from '../src/data';
import { categoryOf, myPosition, myScore } from '../src/logic/selectors';
import { toggleTag, useAppState, type Kind } from '../src/state/store';
import { colors, radius } from '../src/theme';
import { Avatar, Btn, Chip, Icon, RankRow, T } from '../src/ui';

export default function Score() {
  const params = useLocalSearchParams<{ kind?: string; id?: string }>();
  const kind: Kind = params.kind === 'instructor' ? 'instructor' : 'class';
  const id = params.id ?? '';
  const s = useAppState();

  const category = categoryOf(kind, id);
  const score = myScore(s, kind, id);
  if (!category || score === null) return null;

  const { pos, total, flat } = myPosition(s, kind, category, id);
  const name = kind === 'class' ? getClass(id)?.name ?? id : getInstructor(id)?.name ?? id;
  const neighbors = flat.slice(Math.max(0, pos - 2), pos + 1);
  const firstShown = Math.max(0, pos - 2);

  const cls = kind === 'class' ? getClass(id) : undefined;
  const myTags = s.tags[id] ?? [];
  // Suggest the first instructor of this class you haven't ranked yet.
  const nextIns = cls?.instructorIds.map((iid) => getInstructor(iid)).find((i) => i && myScore(s, 'instructor', i.id) === null);

  const label = (rid: string) => (kind === 'class' ? getClass(rid)?.name : getInstructor(rid)?.name) ?? rid;
  const meta = (rid: string) => (kind === 'class' ? getStudio(getClass(rid)?.studioId ?? '')?.name : getInstructor(rid)?.specialty);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 24, gap: 18 }}>
        <View style={{ alignItems: 'center', gap: 8 }}>
          <T w={800} size={13} color={colors.deep} style={{ textTransform: 'uppercase', letterSpacing: 1 }}>
            {copy.score.ranked}
          </T>
          <View style={{ padding: 10, borderRadius: 80, backgroundColor: colors.blush }}>
            <View style={{ width: 132, height: 132, borderRadius: 66, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' }}>
              <T w={900} size={48} color={colors.white}>
                {score.toFixed(1)}
              </T>
              <T w={700} size={13} color={colors.white}>
                {copy.score.outOf}
              </T>
            </View>
          </View>
          <T w={900} size={24} style={{ textAlign: 'center' }}>
            {name}
          </T>
          <T w={700} color={colors.mute} style={{ textAlign: 'center' }}>
            {copy.score.position(pos, total, categoryLabel(category), kind)}
          </T>
        </View>

        <View style={{ borderWidth: 1, borderColor: colors.border, borderRadius: radius.card, overflow: 'hidden' }}>
          {neighbors.map((n, i) => (
            <RankRow
              key={n.id}
              rank={firstShown + i + 1}
              name={label(n.id)}
              meta={meta(n.id)}
              score={n.score}
              highlight={n.id === id}
              last={i === neighbors.length - 1}
            />
          ))}
        </View>

        {kind === 'class' ? (
          <View style={{ gap: 8 }}>
            <T w={800}>
              {copy.score.tagsTitle}{' '}
              <T w={600} color={colors.mute}>
                {copy.score.optional}
              </T>
            </T>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {TAGS.map((t) => (
                <Chip key={t} label={t} on={myTags.includes(t)} onPress={() => toggleTag(id, t)} />
              ))}
            </View>
          </View>
        ) : null}

        {nextIns ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => router.replace({ pathname: '/rank', params: { kind: 'instructor', id: nextIns.id } })}
            style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.blush, borderRadius: radius.card, padding: 14, opacity: pressed ? 0.8 : 1 })}
          >
            <Avatar initials={nextIns.initials} size={48} strong />
            <View style={{ flex: 1 }}>
              <T w={900} size={16}>
                {copy.score.nextInstructor(nextIns.name)}
              </T>
              <T size={13} color={colors.mute}>
                {copy.score.nextInstructorSub}
              </T>
            </View>
            <Icon name="chevron-forward" />
          </Pressable>
        ) : null}
      </ScrollView>

      <View style={{ flexDirection: 'row', gap: 10, paddingHorizontal: 20, paddingTop: 8, paddingBottom: 8 }}>
        <Btn label={copy.score.share} icon="share-outline" kind="outline" onPress={() => Share.share({ message: copy.score.shareText(name, score.toFixed(1)) })} />
        <Btn label={copy.score.done} onPress={() => router.back()} />
      </View>
    </SafeAreaView>
  );
}
