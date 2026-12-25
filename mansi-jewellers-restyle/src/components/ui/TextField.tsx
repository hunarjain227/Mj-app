import { View, Text, TextInput, StyleSheet, TextInputProps } from 'react-native';
import { useTranslation } from 'react-i18next';
import { colors, fonts } from '@/constants/theme';

interface Props extends Omit<TextInputProps, 'style'> {
  label: string;
  error?: string;
  prefix?: string;
}

/** Underlined field in the style of the website's enquiry form. */
export default function TextField({ label, error, prefix, multiline, ...input }: Props) {
  const { i18n } = useTranslation();
  return (
    <View style={styles.wrap}>
      <Text style={[styles.label, { letterSpacing: i18n.language === 'hi' ? 0 : 1.4 }]}>{label.toUpperCase()}</Text>
      <View style={[styles.box, error ? styles.boxError : null]}>
        {prefix ? <Text style={styles.prefix}>{prefix}</Text> : null}
        <TextInput
          {...input}
          multiline={multiline}
          accessibilityLabel={label}
          placeholderTextColor="#8C766A"
          style={[styles.input, multiline ? { minHeight: 84, textAlignVertical: 'top' } : null]}
        />
      </View>
      {error ? <Text style={styles.error} accessibilityLiveRegion="polite">{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: 20 },
  label: { fontFamily: fonts.bodyMedium, fontSize: 10, color: colors.chocolate },
  box: { flexDirection: 'row', alignItems: 'center', minHeight: 48, borderBottomWidth: 1, borderBottomColor: '#B9A58F' },
  boxError: { borderBottomColor: colors.danger },
  prefix: { fontFamily: fonts.bodySemi, fontSize: 15, color: colors.chocolate, marginRight: 10 },
  input: { flex: 1, fontFamily: fonts.body, fontSize: 15, color: colors.chocolate, paddingVertical: 10 },
  error: { fontFamily: fonts.body, fontSize: 12, color: colors.danger, marginTop: 4 },
});
