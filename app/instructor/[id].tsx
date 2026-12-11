// Instructor profile: follows the person across studios.
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, View } from 'react-native';

import { copy } from '../../src/copy';
import { STUDIOS, categoryLabel, classesForInstructor, getInstructor, instructorCityRank } from '../../src/data';
import { myScore } from '../../src/logic/selectors';
import { toggleFollow, useAppState } from '../../src/state/store';
import { colors, radius } from '../../src/theme';
import { Avatar, Icon, IconBtn, RankRow, Screen, T } from '../../src/ui';

export default function InstructorPage() {
  const { id = '' } = useLocalSearchParams<{ id: string }>();
  const s = useAppState();
  const ins = getInstructor(id);
  if (!ins) return null;

  const following = s.following.includes(id);
  const mine = myScore(s, 'instructor', id);
  const city = instructorCityRank(id);
  const classes = classesForInstructor(id);
  // One row per studio, scored by the best community score of their classes there.
  const studios = STUDIOS.map((st) => {
    const here = classes.filter((c) => c.studioId === st.id);
    if (here.length === 0) return null;
    return { studio: st, names: here.map((c) => c.name).join(', '), score: Math.max(...here.map((c) => c.community.score)) };
  }).filter((x) => x !== null);

  return (
    <Screen>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <IconBtn name="chevron-back" label={copy.common.back} onPress={() => router.back()} />
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: following }}
          onPress={() => toggleFollow(id)}
          style={{
            minHeight: 44,
            paddingHorizontal: 22,
            borderRadius: radius.pill,
            borderWidth: 2,
            borderColor: colors.primary,
            backgroundColor: following ? colors.white : colors.primary,
            justifyContent: 'center',
          }}
        >
          <T w={900} color={following ? colors.primary : colors.white}>
            {following ? copy.instructor.following : copy.instructor.follow}
          </T>
        </Pressable>
      </View>

      <View style={{ alignItems: 'center', gap: 6 }}>
        <View style={{ padding: 6, borderRadius: 60, backgroundColor: colors.blush }}>
          <Avatar initials={ins.initials} size={96} strong />
        </View>
        <T w={900} size={26}>
          {ins.name}
        </T>
        <T w={700} color={colors.mute}>
          {ins.categories.map(categoryLabel).join(', ')} · {ins.specialty}
        </T>
        {city ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.primary, borderRadius: radius.pill, paddingHorizontal: 14, paddingVertical: 6, marginTop: 4 }}>
            <Icon name="sparkles" size={15} color={colors.white} />
            <T w={900} size={14} color={colors.white}>
              {copy.instructor.cityRank(city.pos, categoryLabel(city.category))}
            </T>
          </View>
        ) : null}
      </View>

      <View style={{ flexDirection: 'row', gap: 8 }}>
        <StatBox value={ins.community.toFixed(1)} label={copy.instructor.avg} />
        <StatBox value={ins.followers >= 1000 ? `${(ins.followers / 1000).toFixed(1)}k` : String(ins.followers)} label={copy.instructor.followers} />
        <StatBox value={mine !== null ? mine.toFixed(1) : '–'} label={copy.instructor.yourScore} />
      </View>

      <View>
        <T w={900} size={17}>
          {copy.instructor.teaches}
        </T>
        {studios.map((row, i) => (
          <RankRow
            key={row.studio.id}
            name={row.studio.name}
            meta={`${row.studio.neighborhood} · ${row.names}`}
            score={row.score}
            last={i === studios.length - 1}
          />
        ))}
      </View>

      <Pressable
        accessibilityRole="button"
        onPress={() => router.push({ pathname: '/rank', params: { kind: 'instructor', id } })}
        style={{ alignSelf: 'center', minHeight: 44, justifyContent: 'center' }}
      >
        <T w={800} color={colors.primary}>
          {copy.instructor.rankThem}
        </T>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        onPress={() => router.push('/plus')}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 2, borderStyle: 'dashed', borderColor: colors.soft, borderRadius: radius.card, padding: 14 }}
      >
        <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colors.blush, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="lock-closed-outline" size={20} />
        </View>
        <View style={{ flex: 1 }}>
          <T w={900}>{copy.instructor.alertsTitle(ins.name)}</T>
          <T size={13} color={colors.mute}>
            {copy.instructor.alertsBody}
          </T>
        </View>
      </Pressable>
    </Screen>
  );
}

function StatBox({ value, label }: { value: string; label: string }) {
  return (
    <View style={{ flex: 1, backgroundColor: colors.blush, borderRadius: 18, paddingVertical: 12, alignItems: 'center' }}>
      <T w={900} size={24} color={colors.primary}>
        {value}
      </T>
      <T w={800} size={12}>
        {label}
      </T>
    </View>
  );
}
