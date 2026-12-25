import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Button from './Button';
import { colors, fonts } from '@/constants/theme';

interface Props { title: string; body?: string; actionLabel?: string; onAction?: () => void }

export default function EmptyState({ title, body, actionLabel, onAction }: Props) {
  return (
    <View style={styles.wrap}>
      <Ionicons name="diamond-outline" size={40} color={colors.walnut} />
      <Text style={styles.title}>{title}</Text>
      {body ? <Text style={styles.body}>{body}</Text> : null}
      {actionLabel && onAction ? <View style={{ marginTop: 16, alignSelf: 'stretch' }}><Button title={actionLabel} onPress={onAction} variant="outline" /></View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', padding: 32 },
  title: { fontFamily: fonts.displayBold, fontSize: 21, color: colors.chocolate, marginTop: 12, textAlign: 'center' },
  body: { fontFamily: fonts.body, fontSize: 14, color: colors.muted, marginTop: 6, textAlign: 'center', lineHeight: 20 },
});
