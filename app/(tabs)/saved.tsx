// Want to try: classes you saved for later.
import { router } from 'expo-router';
import { View } from 'react-native';

import { copy } from '../../src/copy';
import { getClass, getStudio } from '../../src/data';
import { useAppState } from '../../src/state/store';
import { colors } from '../../src/theme';
import { RankRow, Screen, T } from '../../src/ui';

export default function Saved() {
  const s = useAppState();
  const items = s.wantToTry.map((id) => getClass(id)).filter((c) => c !== undefined);

  return (
    <Screen>
      <T w={900} size={28}>
        {copy.saved.title}
      </T>
      {items.length === 0 ? (
        <T color={colors.mute}>{copy.saved.empty}</T>
      ) : (
        <View>
          {items.map((c, i) => {
            const st = getStudio(c.studioId);
            return (
              <RankRow
                key={c.id}
                name={c.name}
                meta={`${st?.name ?? ''} · ${st?.neighborhood ?? ''}`}
                score={c.community.score}
                onPress={() => router.push(`/class/${c.id}`)}
                last={i === items.length - 1}
              />
            );
          })}
        </View>
      )}
    </Screen>
  );
}
