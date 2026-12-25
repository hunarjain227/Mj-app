import { useState } from 'react';
import { Text, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import AuthShell from '@/components/ui/AuthShell';
import Button from '@/components/ui/Button';
import TextField from '@/components/ui/TextField';
import { colors, fonts } from '@/constants/theme';
import { isValid, nameSchema, emailSchema, passwordSchema } from '@/utils/validation';
import { authErrorKey } from '@/utils/authErrors';
import { registerWithEmail } from '@/services/auth';

export default function Register() {
  const { t } = useTranslation();
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setFormError('');
    const next: Record<string, string> = {};
    if (!isValid(nameSchema, name)) next.name = t('errName');
    if (!isValid(emailSchema, email)) next.email = t('errEmail');
    if (!isValid(passwordSchema, password)) next.password = t('errPassword');
    setErrors(next);
    if (Object.keys(next).length) return;
    setLoading(true);
    try {
      await registerWithEmail(name, email, password); // listener redirects to the app
    } catch (e) {
      setFormError(t(authErrorKey(e)));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell eyebrow={t('regEyebrow')} lead={t('regLead')} accent={t('regAccent')}>
      <TextField label={t('name')} value={name} onChangeText={setName} autoComplete="name" error={errors.name} />
      <TextField label={t('email')} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoComplete="email" error={errors.email} />
      <TextField label={t('password')} value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none" autoComplete="new-password" error={errors.password} />
      {formError ? <Text style={styles.formError} accessibilityLiveRegion="polite">{formError}</Text> : null}
      <Button title={t('register')} onPress={submit} loading={loading} arrow />
      <View style={styles.bottom}>
        <Text style={styles.muted}>{t('haveAccount')} </Text>
        <Text style={styles.link} onPress={() => router.back()} accessibilityRole="link">{t('login')}</Text>
      </View>
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  formError: { fontFamily: fonts.bodyMedium, fontSize: 13, color: colors.danger, marginBottom: 12 },
  bottom: { flexDirection: 'row', justifyContent: 'center', marginTop: 'auto', paddingTop: 28 },
  muted: { fontFamily: fonts.body, fontSize: 14, color: colors.muted },
  link: { fontFamily: fonts.bodySemi, fontSize: 14, color: colors.goldText },
});
