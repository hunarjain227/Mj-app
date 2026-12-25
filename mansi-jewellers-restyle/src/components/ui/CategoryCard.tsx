import { Pressable, Text, View, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, fonts, radius } from '@/constants/theme';
import ArrowCircle from './ArrowCircle';

interface Props { index: number; name: string; tagline?: string; width: number; onPress: () => void }

const TONES: [string, string][] = [
  ['#4A2D20', '#2D1810'],
  ['#8A6045', '#5C3A28'],
  ['#3A2218', '#241410'],
  ['#8A6045', '#5C3A28'],
];

/** Numbered brown card with a thin gold ornament, as on the website. */
export default function CategoryCard({ index, name, tagline, width, onPress }: Props) {
  const tone = TONES[index % TONES.length];
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={name}
      style={({ pressed }) => ({ width, opacity: pressed ? 0.88 : 1 })}
    >
      <LinearGradient colors={tone} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.card}>
        <View style={styles.top}>
          <Text style={styles.num}>{String(index + 1).padStart(2, '0')}</Text>
          <ArrowCircle size={24} />
        </View>
        <View style={styles.ornament} pointerEvents="none">
          <View style={styles.ellipse} />
          <View style={styles.dot} />
        </View>
        <View>
          <Text style={styles.name} numberOfLines={2}>{name}</Text>
          {tagline ? <Text style={styles.tag} numberOfLines={2}>{tagline}</Text> : null}
        </View>
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { height: 210, borderRadius: radius.sm, padding: 14, justifyContent: 'space-between', overflow: 'hidden' },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  num: { fontFamily: fonts.bodyMedium, fontSize: 11, color: colors.cream },
  ornament: { position: 'absolute', left: 0, right: 0, top: 46, alignItems: 'center' },
  ellipse: { width: 64, height: 96, borderRadius: 48, borderWidth: 1, borderColor: 'rgba(227,197,145,0.75)', transform: [{ rotate: '-18deg' }] },
  dot: { position: 'absolute', top: 44, width: 7, height: 7, borderRadius: 4, backgroundColor: colors.gold },
  name: { fontFamily: fonts.display, fontSize: 21, color: colors.cream },
  tag: { fontFamily: fonts.body, fontSize: 11, lineHeight: 15, color: 'rgba(245,237,227,0.82)', marginTop: 3 },
});
