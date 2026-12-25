import { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import AuthShell from '@/components/ui/AuthShell';
import Button from '@/components/ui/Button';
import TextField from '@/components/ui/TextField';
import { colors, fonts, radius } from '@/constants/theme';
import { isValid, phoneSchema, emailSchema, passwordSchema } from '@/utils/validation';
import { authErrorKey } from '@/utils/authErrors';
import { sendOtp, loginWithEmail, sendReset } from '@/services/auth';

export default function Login() {
  const { t } = useTranslation();
  const router = useRouter();
  const [mode, setMode] = useState<'phone' | 'email'>('phone');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');
  const [info, setInfo] = useState('');
  const [loading, setLoading] = useState(false);

  const submitPhone = async () => {
    setFormError('');
    if (!isValid(phoneSchema, phone)) return setErrors({ phone: t('errPhone') });
    setErrors({});
    setLoading(true);
    try {
      await sendOtp(phone);
      router.push({ pathname: '/(auth)/otp', params: { phone } });
    } catch (e) {
      setFormError(t(authErrorKey(e)));
    } finally {
      setLoading(false);
    }
  };

  const submitEmail = async () => {
    setFormError('');
    setInfo('');
    const next: Record<string, string> = {};
    if (!isValid(emailSchema, email)) next.email = t('errEmail');
    if (!isValid(passwordSchema, password)) next.password = t('errPassword');
    setErrors(next);
    if (Object.keys(next).length) return;
    setLoading(true);
    try {
      await loginWithEmail(email, password);
    } catch (e) {
      setFormError(t(authErrorKey(e)));
    } finally {
      setLoading(false);
    }
  };

  const forgot = async () => {
    setFormError('');
    if (!isValid(emailSchema, email)) return setErrors({ email: t('errEmail') });
    try {
      await sendReset(email);
      setInfo(t('resetSent'));
    } catch (e) {
      setFormError(t(authErrorKey(e)));
    }
  };

  return (
    <AuthShell eyebrow={t('loginEyebrow')} lead={t('loginLead')} accent={t('loginAccent')}>
      <View style={styles.tabs} accessibilityRole="tablist">
        {(['phone', 'email'] as const).map((m) => (
          <Pressable key={m} accessibilityRole="tab" accessibilityState={{ selected: mode === m }} onPress={() => { setMode(m); setErrors({}); setFormError(''); }} style={[styles.tab, mode === m && styles.tabOn]}>
            <Text style={[styles.tabText, mode === m && styles.tabTextOn]}>{t(m === 'phone' ? 'phoneTab' : 'emailTab')}</Text>
          </Pressable>
        ))}
      </View>

      {mode === 'phone' ? (
        <>
          <TextField label={t('mobileNumber')} prefix="+91" value={phone} onChangeText={(v) => setPhone(v.replace(/\D/g, ''))} keyboardType="number-pad" maxLength={10} autoComplete="tel" error={errors.phone} />
          {formError ? <Text style={styles.formError} accessibilityLiveRegion="polite">{formError}</Text> : null}
          <Button title={t('sendOtp')} onPress={submitPhone} loading={loading} arrow />
        </>
      ) : (
        <>
          <TextField label={t('email')} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoComplete="email" error={errors.email} />
          <TextField label={t('password')} value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none" autoComplete="password" error={errors.password} />
          {formError ? <Text style={styles.formError} accessibilityLiveRegion="polite">{formError}</Text> : null}
          {info ? <Text style={styles.info}>{info}</Text> : null}
          <Button title={t('login')} onPress={submitEmail} loading={loading} arrow />
          <Text style={styles.link} onPress={forgot} accessibilityRole="button">{t('forgot')}</Text>
        </>
      )}

      <View style={styles.bottom}>
        <Text style={styles.muted}>{t('noAccount')} </Text>
        <Text style={styles.linkInline} onPress={() => router.push('/(auth)/register')} accessibilityRole="link">{t('register')}</Text>
      </View>
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  tabs: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: colors.line, marginBottom: 24 },
  tab: { paddingVertical: 12, marginRight: 24, borderBottomWidth: 2, borderBottomColor: 'transparent', marginBottom: -1 },
  tabOn: { borderBottomColor: colors.gold },
  tabText: { fontFamily: fonts.bodyMedium, fontSize: 13, color: colors.muted },
  tabTextOn: { color: colors.chocolate, fontFamily: fonts.bodySemi },
  formError: { fontFamily: fonts.bodyMedium, fontSize: 13, color: colors.danger, marginBottom: 12 },
  info: { fontFamily: fonts.bodyMedium, fontSize: 13, color: colors.success, marginBottom: 12 },
  link: { fontFamily: fonts.bodySemi, fontSize: 13, color: colors.muted, textAlign: 'center', marginTop: 16, padding: 8 },
  bottom: { flexDirection: 'row', justifyContent: 'center', marginTop: 'auto', paddingTop: 28 },
  muted: { fontFamily: fonts.body, fontSize: 14, color: colors.muted },
  linkInline: { fontFamily: fonts.bodySemi, fontSize: 14, color: colors.goldText, borderRadius: radius.sm },
});
