// Welcome: shown once on first open. Asks for a first name, then opens the app.
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, TextInput, View } from 'react-native';

import { copy } from '../src/copy';
import { finishWelcome } from '../src/state/store';
import { colors, fonts, radius } from '../src/theme';
import { Btn, Icon, Screen, T, type IconName } from '../src/ui';

export default function Welcome() {
  const [name, setName] = useState('');
  const start = () => finishWelcome(name);

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen edges={['top', 'bottom']} footer={<Btn label={copy.welcome.start} onPress={start} style={{ flex: 0 }} />}>
        <View style={{ alignItems: 'center', gap: 10, paddingTop: 24 }}>
          <View
            style={{ width: 88, height: 88, borderRadius: 44, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' }}
          >
            <Icon name="heart" size={44} color={colors.white} />
          </View>
          <T w={900} size={34} color={colors.primary}>
            {copy.brand}
          </T>
          <T w={900} size={24} style={{ textAlign: 'center' }}>
            {copy.welcome.title}
          </T>
          <T w={600} color={colors.mute} style={{ textAlign: 'center' }}>
            {copy.welcome.body}
          </T>
        </View>

        <View style={{ backgroundColor: colors.blush, borderRadius: radius.big, padding: 18, gap: 14 }}>
          {copy.welcome.points.map((p) => (
            <View key={p.icon} style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
              <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name={p.icon as IconName} size={18} />
              </View>
              <T w={700} style={{ flex: 1, paddingTop: 7 }}>
                {p.text}
              </T>
            </View>
          ))}
        </View>

        <View style={{ gap: 8 }}>
          <T w={800}>{copy.welcome.nameLabel}</T>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder={copy.welcome.namePlaceholder}
            placeholderTextColor={colors.mute}
            autoCapitalize="words"
            autoCorrect={false}
            returnKeyType="done"
            onSubmitEditing={start}
            maxLength={24}
            accessibilityLabel={copy.welcome.nameLabel}
            style={{
              minHeight: 52,
              borderRadius: radius.pill,
              borderWidth: 2,
              borderColor: colors.border,
              paddingHorizontal: 18,
              fontFamily: fonts[700],
              fontSize: 16,
              color: colors.ink,
            }}
          />
          <T w={600} size={13} color={colors.mute}>
            {copy.welcome.demoNote}
          </T>
        </View>
      </Screen>
    </KeyboardAvoidingView>
  );
}
