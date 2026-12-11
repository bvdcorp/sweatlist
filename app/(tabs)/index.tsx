// Home: your stats and what your friends ranked.
import { router } from 'expo-router';
import { Pressable, View } from 'react-native';

import { copy } from '../../src/copy';
import { FEED, getClass, getFriend, getInstructor, getStudio } from '../../src/data';
import { homeStats } from '../../src/logic/selectors';
import { useAppState } from '../../src/state/store';
import { colors, radius } from '../../src/theme';
import { Avatar, Card, IconBtn, ScoreBubble, Screen, SectionTitle, T, Tag } from '../../src/ui';

export default function Home() {
  const s = useAppState();
  const stats = homeStats(s);

  return (
    <Screen>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <T w={900} size={28} color={colors.primary}>
          {copy.brand}
        </T>
        <IconBtn name="notifications-outline" label="Notifications" onPress={() => {}} />
      </View>

      <View>
        <T w={600} color={colors.mute}>
          {copy.home.hi(s.name)}
        </T>
        <T w={800} size={26}>
          {copy.home.title}
        </T>
      </View>

      <View style={{ backgroundColor: colors.primary, borderRadius: radius.big, padding: 18, gap: 14 }}>
        <T w={700} size={13} color={colors.white} style={{ textTransform: 'uppercase', letterSpacing: 1, opacity: 0.9 }}>
          {copy.home.statsLabel}
        </T>
        <View style={{ flexDirection: 'row' }}>
          <Stat value={String(stats.classes)} label={copy.home.classes} />
          <Stat value={String(stats.studios)} label={copy.home.studios} />
          <Stat value={stats.top !== null ? stats.top.toFixed(1) : '–'} label={copy.home.topScore} />
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/recap')}
          style={{ alignSelf: 'flex-start', backgroundColor: colors.white, borderRadius: radius.pill, paddingHorizontal: 16, minHeight: 44, justifyContent: 'center' }}
        >
          <T w={800} size={14} color={colors.primary}>
            {copy.home.recap}
          </T>
        </Pressable>
      </View>

      <SectionTitle>{copy.home.feedTitle}</SectionTitle>

      <View style={{ gap: 12 }}>
        {FEED.map((item) => {
          const friend = getFriend(item.friendId);
          const cls = getClass(item.classId);
          if (!friend || !cls) return null;
          const studio = getStudio(cls.studioId);
          const ins = item.instructorId ? getInstructor(item.instructorId) : undefined;
          const meta = [studio?.name, studio?.neighborhood, ins ? `with ${ins.name}` : null].filter(Boolean).join(' · ');
          return (
            <Card key={item.id} onPress={() => router.push(`/class/${cls.id}`)}>
              <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
                <Avatar initials={friend.initials} />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <T size={15}>
                    <T w={800}>{friend.name}</T> {item.kind === 'ranked' ? copy.home.ranked : copy.home.wants}{' '}
                    <T w={800}>{cls.name}</T>
                  </T>
                  <T size={13} color={colors.mute} lines={1}>
                    {meta}
                  </T>
                </View>
                {item.score !== undefined ? <ScoreBubble score={item.score} /> : null}
              </View>
              {item.tags?.length ? (
                <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
                  {item.tags.map((t) => (
                    <Tag key={t} label={t} />
                  ))}
                </View>
              ) : null}
            </Card>
          );
        })}
      </View>
    </Screen>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View style={{ flex: 1 }}>
      <T w={900} size={26} color={colors.white}>
        {value}
      </T>
      <T w={600} size={12} color={colors.white} style={{ opacity: 0.9 }}>
        {label}
      </T>
    </View>
  );
}
