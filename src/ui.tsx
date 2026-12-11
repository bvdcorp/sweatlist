// Shared building blocks so every screen matches the pink-and-white mockup.
import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps, ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, fonts, radius, scoreColors, type Weight } from './theme';

export type IconName = ComponentProps<typeof Ionicons>['name'];

/** Text in Nunito. Pick a weight instead of fontWeight. */
export function T({
  children,
  w = 600,
  size = 15,
  color = colors.ink,
  style,
  lines,
}: {
  children: ReactNode;
  w?: Weight;
  size?: number;
  color?: string;
  style?: StyleProp<TextStyle>;
  lines?: number;
}) {
  return (
    <Text numberOfLines={lines} style={[{ fontFamily: fonts[w], fontSize: size, color }, style]}>
      {children}
    </Text>
  );
}

/** Full screen with safe areas, a scrolling body and an optional pinned footer. */
export function Screen({
  children,
  footer,
  bg = colors.bg,
  edges = ['top'],
  padded = true,
}: {
  children: ReactNode;
  footer?: ReactNode;
  bg?: string;
  edges?: ('top' | 'bottom')[];
  padded?: boolean;
}) {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: bg }} edges={edges}>
      <ScrollView contentContainerStyle={[padded && s.page]} showsVerticalScrollIndicator={false}>
        {children}
      </ScrollView>
      {footer ? <View style={s.footer}>{footer}</View> : null}
    </SafeAreaView>
  );
}

export function Icon({ name, size = 22, color = colors.primary }: { name: IconName; size?: number; color?: string }) {
  return <Ionicons name={name} size={size} color={color} />;
}

/** Round 44px icon button (back, close, share). */
export function IconBtn({
  name,
  label,
  onPress,
  bg = colors.blush,
}: {
  name: IconName;
  label: string;
  onPress: () => void;
  bg?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [s.iconBtn, { backgroundColor: bg }, pressed && { opacity: 0.7 }]}
    >
      <Icon name={name} />
    </Pressable>
  );
}

export function Btn({
  label,
  onPress,
  kind = 'primary',
  icon,
  style,
}: {
  label: string;
  onPress: () => void;
  kind?: 'primary' | 'outline';
  icon?: IconName;
  style?: StyleProp<ViewStyle>;
}) {
  const primary = kind === 'primary';
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [s.btn, primary ? s.btnPrimary : s.btnOutline, pressed && { opacity: 0.8 }, style]}
    >
      {icon ? <Icon name={icon} size={18} color={primary ? colors.white : colors.primary} /> : null}
      <T w={900} size={16} color={primary ? colors.white : colors.primary}>
        {label}
      </T>
    </Pressable>
  );
}

/** Pill chip: filled pink when on. */
export function Chip({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
      onPress={onPress}
      style={[s.chip, on ? { backgroundColor: colors.primary, borderColor: colors.primary } : null]}
    >
      <T w={800} size={14} color={on ? colors.white : colors.deep}>
        {label}
      </T>
    </Pressable>
  );
}

/** Small soft tag, not tappable. */
export function Tag({ label }: { label: string }) {
  return (
    <View style={s.tag}>
      <T w={700} size={12} color={colors.deep}>
        {label}
      </T>
    </View>
  );
}

/** Beli-style score circle out of 10. */
export function ScoreBubble({ score, size = 46 }: { score: number; size?: number }) {
  const c = scoreColors(score);
  return (
    <View
      accessibilityLabel={`${score.toFixed(1)} out of 10`}
      style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: c.bg, alignItems: 'center', justifyContent: 'center' }}
    >
      <T w={900} size={Math.round(size * 0.35)} color={c.fg}>
        {score.toFixed(1)}
      </T>
    </View>
  );
}

export function Avatar({ initials, size = 40, strong }: { initials: string; size?: number; strong?: boolean }) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: strong ? colors.soft : colors.avatar,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <T w={900} size={Math.round(size * 0.36)} color={strong ? colors.softInk : colors.deep}>
        {initials}
      </T>
    </View>
  );
}

export function SectionTitle({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <View style={s.sectionRow}>
      <T w={900} size={18}>
        {children}
      </T>
      {right}
    </View>
  );
}

export function Card({ children, style, onPress }: { children: ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void }) {
  if (onPress) {
    return (
      <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [s.card, style, pressed && { opacity: 0.85 }]}>
        {children}
      </Pressable>
    );
  }
  return <View style={[s.card, style]}>{children}</View>;
}

/** Row in a ranked list: number, name + meta, score. */
export function RankRow({
  rank,
  name,
  meta,
  score,
  highlight,
  onPress,
  last,
}: {
  rank?: number | string;
  name: string;
  meta?: string;
  score: number | null;
  highlight?: boolean;
  onPress?: () => void;
  last?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [
        s.rankRow,
        !last && { borderBottomWidth: 1, borderBottomColor: colors.border },
        highlight && { backgroundColor: colors.blush },
        pressed && { opacity: 0.8 },
      ]}
    >
      {rank !== undefined ? (
        <T w={900} size={16} color={colors.primary} style={{ width: 24 }}>
          {rank}
        </T>
      ) : null}
      <View style={{ flex: 1, minWidth: 0 }}>
        <T w={highlight ? 900 : 800} size={16} lines={1}>
          {name}
        </T>
        {meta ? (
          <T w={600} size={13} color={colors.mute} lines={1}>
            {meta}
          </T>
        ) : null}
      </View>
      {score !== null ? <ScoreBubble score={score} size={42} /> : null}
    </Pressable>
  );
}

export const s = StyleSheet.create({
  page: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 120, gap: 18 },
  footer: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 30, borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: colors.bg },
  iconBtn: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  btn: { minHeight: 52, borderRadius: radius.pill, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingHorizontal: 18, flex: 1 },
  btnPrimary: { backgroundColor: colors.primary },
  btnOutline: { backgroundColor: colors.white, borderWidth: 2, borderColor: colors.primary },
  chip: { minHeight: 40, paddingHorizontal: 16, borderRadius: radius.pill, borderWidth: 2, borderColor: colors.border, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  tag: { backgroundColor: colors.blush, paddingHorizontal: 10, paddingVertical: 5, borderRadius: radius.pill },
  sectionRow: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
  card: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.card, padding: 14, gap: 10, backgroundColor: colors.white },
  rankRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, paddingHorizontal: 4 },
});
