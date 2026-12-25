import { Pressable, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { colors, fonts, radius } from '@/constants/theme';

interface Props {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'outline' | 'gold';
  loading?: boolean;
  disabled?: boolean;
  arrow?: boolean;
}

export default function Button({ title, onPress, variant = 'primary', loading, disabled, arrow }: Props) {
  const { i18n } = useTranslation();
  const off = disabled || loading;
  const bg = variant === 'primary' ? colors.chocolate : variant === 'gold' ? colors.gold : 'transparent';
  const fg = variant === 'primary' ? colors.cream : colors.chocolate;
  const border = variant === 'outline' ? colors.walnut : bg;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!off, busy: !!loading }}
      onPress={onPress}
      disabled={off}
      style={({ pressed }) => [styles.base, { backgroundColor: bg, borderColor: border, opacity: off ? 0.55 : pressed ? 0.85 : 1 }]}
    >
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <>
          <Text style={[styles.text, { color: fg, letterSpacing: i18n.language === 'hi' ? 0 : 1.4 }]}>{title.toUpperCase()}</Text>
          {arrow ? <Feather name="arrow-up-right" size={16} color={fg} /> : null}
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { minHeight: 52, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 10, borderWidth: 1, paddingHorizontal: 22 },
  text: { fontFamily: fonts.bodySemi, fontSize: 12 },
});
