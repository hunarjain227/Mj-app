import { Text, View, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { colors, fonts } from '@/constants/theme';

/** Small tracked label with a gold hairline in front: the signature of the design. */
export default function Eyebrow({ label, number, onDark }: { label: string; number?: string; onDark?: boolean }) {
  const { i18n } = useTranslation();
  const accent = onDark ? colors.goldLight : colors.goldText;
  const track = i18n.language === 'hi' ? 0 : 2; // letter-spacing breaks Devanagari conjuncts
  return (
    <View style={styles.row}>
      {number ? <Text style={[styles.num, { color: accent }]}>{number}</Text> : null}
      <View style={[styles.line, { backgroundColor: accent }]} />
      <Text style={[styles.label, { color: onDark ? colors.cream : colors.muted, letterSpacing: track }]}>{label.toUpperCase()}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  num: { fontFamily: fonts.bodyMedium, fontSize: 11 },
  line: { width: 24, height: 1 },
  label: { fontFamily: fonts.bodyMedium, fontSize: 10 },
});
