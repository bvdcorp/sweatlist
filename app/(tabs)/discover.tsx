// Discover: search, categories, and the top classes in Miami.
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, TextInput, View } from 'react-native';

import { copy } from '../../src/copy';
import { CATEGORIES, CLASSES, INSTRUCTORS, STUDIOS, friendScoreFor, getStudio, type CategoryId } from '../../src/data';
import { topClasses } from '../../src/logic/selectors';
import { colors, radius } from '../../src/theme';
import { Card, Chip, Icon, RankRow, Screen, SectionTitle, T } from '../../src/ui';

export default function Discover() {
  const [cat, setCat] = useState<CategoryId>('pilates');
  const [who, setWho] = useState<'friends' | 'all'>('friends');
  const [q, setQ] = useState('');

  const label = CATEGORIES.find((c) => c.id === cat)?.label ?? '';

  const rows = useMemo(() => {
    const list = topClasses(cat).map((c) => {
      const f = friendScoreFor(c.id);
      return { cls: c, friends: f, score: who === 'friends' && f ? f.avg : c.community.score };
    });
    const filtered = who === 'friends' ? list.filter((r) => r.friends) : list;
    return filtered.sort((a, b) => b.score - a.score).slice(0, 5);
  }, [cat, who]);

  const search = q.trim().toLowerCase();
  const results = useMemo(() => {
    if (!search) return null;
    const studioIds = STUDIOS.filter((st) => st.name.toLowerCase().includes(search) || st.neighborhood.toLowerCase().includes(search)).map((st) => st.id);
    const classes = CLASSES.filter((c) => c.name.toLowerCase().includes(search) || studioIds.includes(c.studioId));
    const instructors = INSTRUCTORS.filter((i) => i.name.toLowerCase().includes(search));
    return { classes, instructors };
  }, [search]);

  return (
    <Screen>
      <T w={900} size={28}>
        {copy.discover.title}
      </T>

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.blush, borderRadius: radius.pill, paddingHorizontal: 16, minHeight: 48 }}>
        <Icon name="search" size={20} color={colors.mute} />
        <TextInput
          accessibilityLabel="Search"
          value={q}
          onChangeText={setQ}
          placeholder={copy.discover.search}
          placeholderTextColor={colors.mute}
          style={{ flex: 1, fontFamily: 'Nunito_600SemiBold', fontSize: 15, color: colors.ink, paddingVertical: 10 }}
          returnKeyType="search"
          clearButtonMode="while-editing"
        />
      </View>

      {results ? (
        <View>
          {results.instructors.map((i) => (
            <RankRow key={i.id} name={i.name} meta={i.specialty} score={i.community} onPress={() => router.push(`/instructor/${i.id}`)} />
          ))}
          {results.classes.map((c, idx) => {
            const st = getStudio(c.studioId);
            return (
              <RankRow
                key={c.id}
                name={c.name}
                meta={`${st?.name ?? ''} · ${st?.neighborhood ?? ''}`}
                score={c.community.score}
                onPress={() => router.push(`/class/${c.id}`)}
                last={idx === results.classes.length - 1}
              />
            );
          })}
          {results.classes.length + results.instructors.length === 0 ? (
            <T color={colors.mute}>{copy.discover.noResults}</T>
          ) : null}
        </View>
      ) : (
        <>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }} style={{ marginHorizontal: -20 }}>
            <View style={{ width: 12 }} />
            {CATEGORIES.map((c) => (
              <Chip key={c.id} label={c.label} on={c.id === cat} onPress={() => setCat(c.id)} />
            ))}
            <View style={{ width: 12 }} />
          </ScrollView>

          <SectionTitle
            right={
              <View style={{ flexDirection: 'row', backgroundColor: colors.blush, borderRadius: radius.pill, padding: 3 }}>
                <Toggle label={copy.discover.friends} on={who === 'friends'} onPress={() => setWho('friends')} />
                <Toggle label={copy.discover.all} on={who === 'all'} onPress={() => setWho('all')} />
              </View>
            }
          >
            {copy.discover.top(label)}
          </SectionTitle>

          <View>
            {rows.map((r, i) => {
              const st = getStudio(r.cls.studioId);
              const meta =
                who === 'friends' && r.friends
                  ? `${st?.name} · ${copy.discover.friendsCount(r.friends.count)}`
                  : `${st?.name} · ${copy.discover.ratings(r.cls.community.count)}`;
              return (
                <RankRow
                  key={r.cls.id}
                  rank={i + 1}
                  name={r.cls.name}
                  meta={meta}
                  score={r.score}
                  onPress={() => router.push(`/class/${r.cls.id}`)}
                  last={i === rows.length - 1}
                />
              );
            })}
            {rows.length === 0 ? <T color={colors.mute}>{copy.discover.noResults}</T> : null}
          </View>

          <Card onPress={() => router.push('/plus')} style={{ backgroundColor: colors.blush, borderWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="sparkles" size={20} color={colors.white} />
            </View>
            <View style={{ flex: 1 }}>
              <T w={900}>{copy.discover.plusTitle}</T>
              <T size={13} color={colors.mute}>
                {copy.discover.plusBody}
              </T>
            </View>
          </Card>
        </>
      )}
    </Screen>
  );
}

function Toggle({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
      onPress={onPress}
      style={{ backgroundColor: on ? colors.primary : 'transparent', borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 6 }}
    >
      <T w={800} size={12} color={on ? colors.white : colors.deep}>
        {label}
      </T>
    </Pressable>
  );
}
