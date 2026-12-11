// Rank flow: pick → bucket → a few "which did you like more?" → score.
// Works for classes and instructors. Opened from the + tab button (pick a
// class), or with ?kind=&id= to rank a specific class or instructor.
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { copy } from '../src/copy';
import { CATEGORIES, CLASSES, categoryLabel, getClass, getInstructor, getStudio, type CategoryId } from '../src/data';
import { answer, maxSteps, nextIndex, removeFrom, startPlacement, type Bucket, type Placement } from '../src/logic/ranking';
import { categoryOf, myScore } from '../src/logic/selectors';
import { getState, listFor, place, useAppState, type Kind } from '../src/state/store';
import { colors, radius } from '../src/theme';
import { Chip, IconBtn, T } from '../src/ui';

type Step = 'pick' | 'bucket' | 'compare';

function describe(kind: Kind, id: string): { name: string; meta: string } {
  if (kind === 'class') {
    const c = getClass(id);
    const st = c ? getStudio(c.studioId) : undefined;
    return { name: c?.name ?? id, meta: [st?.name, st?.neighborhood, c ? `${c.minutes} min` : null].filter(Boolean).join(' · ') };
  }
  const i = getInstructor(id);
  return { name: i?.name ?? id, meta: i?.specialty ?? '' };
}

export default function Rank() {
  const params = useLocalSearchParams<{ kind?: string; id?: string }>();
  const startKind: Kind = params.kind === 'instructor' ? 'instructor' : 'class';
  const s = useAppState();

  const [kind] = useState<Kind>(startKind);
  const [id, setId] = useState<string | null>(params.id ?? null);
  const [step, setStep] = useState<Step>(params.id ? 'bucket' : 'pick');
  const [bucket, setBucket] = useState<Bucket | null>(null);
  const [placement, setPlacement] = useState<Placement | null>(null);
  const [asked, setAsked] = useState(0);

  const category: CategoryId | null = id ? categoryOf(kind, id) : null;

  // The bucket to compare against, without the item itself (re-ranking).
  const others = useMemo(() => {
    if (!id || !category || !bucket) return [];
    return removeFrom(listFor(getState(), kind, category), id)[bucket];
  }, [id, category, bucket, kind]);

  const finish = (b: Bucket, index: number) => {
    if (!id || !category) return;
    place(kind, category, b, index, id);
    router.replace({ pathname: '/score', params: { kind, id } });
  };

  const chooseBucket = (b: Bucket) => {
    if (!id || !category) return;
    setBucket(b);
    const list = removeFrom(listFor(getState(), kind, category), id)[b];
    const p = startPlacement(list.length);
    if (p.done) {
      finish(b, 0);
      return;
    }
    setPlacement(p);
    setAsked(0);
    setStep('compare');
  };

  const onAnswer = (r: 'better' | 'worse' | 'tie' | 'skip') => {
    if (!placement || !bucket) return;
    const next = answer(placement, r);
    setAsked((n) => n + 1);
    if (next.done) finish(bucket, next.lo);
    else setPlacement(next);
  };

  const goBack = () => {
    if (step === 'compare') return setStep('bucket');
    if (step === 'bucket' && !params.id) return setStep('pick');
    router.back();
  };

  const title = kind === 'class' ? copy.rank.title : copy.rank.titleInstructor;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top', 'bottom']}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 8 }}>
        <IconBtn name={step === 'pick' ? 'close' : 'chevron-back'} label={step === 'pick' ? copy.common.close : copy.common.back} onPress={goBack} />
        <T w={800} size={17}>
          {title}
        </T>
        <View style={{ width: 44 }} />
      </View>

      {step === 'pick' ? (
        <Pick
          rankedIds={new Set(Object.keys(s.rankedAt))}
          onPick={(cid) => {
            setId(cid);
            setStep('bucket');
          }}
        />
      ) : null}

      {step !== 'pick' && id && category ? (
        <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40, gap: 20 }}>
          <Subject kind={kind} id={id} category={category} bucket={bucket} onBucket={chooseBucket} />

          {step === 'bucket' ? (
            <T w={600} color={colors.mute} style={{ textAlign: 'center' }}>
              {copy.rank.footer}
            </T>
          ) : null}

          {step === 'compare' && placement && bucket ? (
            <Compare
              kind={kind}
              id={id}
              otherId={others[nextIndex(placement)] ?? ''}
              category={category}
              asked={asked}
              total={Math.max(maxSteps(others.length), asked + 1)}
              onAnswer={onAnswer}
            />
          ) : null}
        </ScrollView>
      ) : null}
    </SafeAreaView>
  );
}

/** Step 1: choose which class you took. */
function Pick({ rankedIds, onPick }: { rankedIds: Set<string>; onPick: (id: string) => void }) {
  const [cat, setCat] = useState<CategoryId | 'all'>('all');
  const [q, setQ] = useState('');
  const search = q.trim().toLowerCase();
  const list = CLASSES.filter((c) => (cat === 'all' || c.category === cat) && (!search || c.name.toLowerCase().includes(search) || (getStudio(c.studioId)?.name.toLowerCase().includes(search) ?? false)));

  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40, gap: 14 }} keyboardShouldPersistTaps="handled">
      <View>
        <T w={900} size={26}>
          {copy.rank.pickTitle}
        </T>
        <T color={colors.mute}>{copy.rank.pickSub}</T>
      </View>
      <TextInput
        accessibilityLabel="Search classes"
        value={q}
        onChangeText={setQ}
        placeholder={copy.discover.search}
        placeholderTextColor={colors.mute}
        style={{ backgroundColor: colors.blush, borderRadius: radius.pill, paddingHorizontal: 16, minHeight: 48, fontFamily: 'Nunito_600SemiBold', fontSize: 15, color: colors.ink }}
      />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        <Chip label="All" on={cat === 'all'} onPress={() => setCat('all')} />
        {CATEGORIES.map((c) => (
          <Chip key={c.id} label={c.label} on={cat === c.id} onPress={() => setCat(c.id)} />
        ))}
      </ScrollView>
      {list.map((c) => {
        const st = getStudio(c.studioId);
        return (
          <Pressable
            key={c.id}
            accessibilityRole="button"
            onPress={() => onPick(c.id)}
            style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.border, opacity: pressed ? 0.7 : 1 })}
          >
            <View style={{ flex: 1 }}>
              <T w={800} size={16}>
                {c.name}
              </T>
              <T size={13} color={colors.mute}>
                {st?.name} · {categoryLabel(c.category)}
              </T>
            </View>
            {rankedIds.has(c.id) ? (
              <T w={800} size={12} color={colors.deep}>
                {copy.rank.alreadyRanked}
              </T>
            ) : null}
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

/** The thing being ranked, with the three bucket buttons. */
function Subject({
  kind,
  id,
  category,
  bucket,
  onBucket,
}: {
  kind: Kind;
  id: string;
  category: CategoryId;
  bucket: Bucket | null;
  onBucket: (b: Bucket) => void;
}) {
  const d = describe(kind, id);
  const prior = myScore(getState(), kind, id);
  return (
    <View style={{ backgroundColor: colors.blush, borderRadius: 22, padding: 16, gap: 12 }}>
      <View>
        <T w={800} size={12} color={colors.deep} style={{ textTransform: 'uppercase', letterSpacing: 1 }}>
          {categoryLabel(category)}
          {prior !== null ? ` · now ${prior.toFixed(1)}` : ''}
        </T>
        <T w={900} size={21}>
          {d.name}
        </T>
        <T w={600} size={14} color={colors.mute}>
          {d.meta}
        </T>
      </View>
      <T w={900} size={17}>
        {copy.rank.bucketTitle}
      </T>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {(['loved', 'fine', 'nope'] as Bucket[]).map((b) => {
          const on = bucket === b;
          return (
            <Pressable
              key={b}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              onPress={() => onBucket(b)}
              style={{
                flex: 1,
                minHeight: 46,
                borderRadius: radius.pill,
                borderWidth: 2,
                borderColor: on ? colors.primary : colors.border,
                backgroundColor: on ? colors.primary : colors.white,
                alignItems: 'center',
                justifyContent: 'center',
                paddingHorizontal: 4,
              }}
            >
              <T w={800} size={14} color={on ? colors.white : colors.deep}>
                {copy.rank.buckets[b]}
              </T>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

/** Head-to-head: tap the one you liked more. */
function Compare({
  kind,
  id,
  otherId,
  category,
  asked,
  total,
  onAnswer,
}: {
  kind: Kind;
  id: string;
  otherId: string;
  category: CategoryId;
  asked: number;
  total: number;
  onAnswer: (r: 'better' | 'worse' | 'tie' | 'skip') => void;
}) {
  const a = describe(kind, id);
  const b = describe(kind, otherId);
  const cat = categoryLabel(category);
  return (
    <View style={{ gap: 16 }}>
      <View>
        <T w={900} size={26}>
          {copy.rank.compareTitle}
        </T>
        <T color={colors.mute}>{kind === 'class' ? copy.rank.compareSub(cat) : copy.rank.compareSubInstructor(cat)}</T>
      </View>

      <View>
        <Option name={a.name} meta={a.meta} isNew onPress={() => onAnswer('better')} />
        <View style={{ alignSelf: 'center', width: 44, height: 44, borderRadius: 22, marginVertical: -10, zIndex: 1, backgroundColor: colors.white, borderWidth: 2, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' }}>
          <T w={900} size={14} color={colors.deep}>
            or
          </T>
        </View>
        <Option name={b.name} meta={b.meta} onPress={() => onAnswer('worse')} />
      </View>

      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 28 }}>
        <Pressable accessibilityRole="button" onPress={() => onAnswer('tie')} style={{ minHeight: 44, justifyContent: 'center' }}>
          <T w={800} color={colors.primary}>
            {copy.rank.tie}
          </T>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={() => onAnswer('skip')} style={{ minHeight: 44, justifyContent: 'center' }}>
          <T w={700} color={colors.mute}>
            {copy.rank.skip}
          </T>
        </Pressable>
      </View>

      <View style={{ flexDirection: 'row', gap: 6, justifyContent: 'center' }} accessibilityLabel={copy.rank.step(asked + 1, total)}>
        {Array.from({ length: total }).map((_, i) => (
          <View key={i} style={{ width: 22, height: 8, borderRadius: 4, backgroundColor: i <= asked ? colors.primary : colors.border }} />
        ))}
      </View>
    </View>
  );
}

function Option({ name, meta, isNew, onPress }: { name: string; meta: string; isNew?: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${name}, ${meta}`}
      onPress={onPress}
      style={({ pressed }) => ({
        borderWidth: 2,
        borderColor: isNew ? colors.primary : colors.border,
        borderRadius: 22,
        padding: 18,
        gap: 4,
        backgroundColor: pressed ? colors.blush : colors.white,
      })}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <T w={900} size={19} style={{ flex: 1 }}>
          {name}
        </T>
        {isNew ? (
          <View style={{ backgroundColor: colors.primary, borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 4 }}>
            <T w={800} size={12} color={colors.white}>
              {copy.rank.newBadge}
            </T>
          </View>
        ) : null}
      </View>
      <T w={600} size={14} color={colors.mute}>
        {meta}
      </T>
    </Pressable>
  );
}
