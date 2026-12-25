import { useEffect, useState } from 'react';
import { Text, StyleSheet } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import AuthShell from '@/components/ui/AuthShell';
import Button from '@/components/ui/Button';
import TextField from '@/components/ui/TextField';
import { colors, fonts } from '@/constants/theme';
import { isValid, otpSchema } from '@/utils/validation';
import { authErrorKey } from '@/utils/authErrors';
import { confirmOtp, sendOtp } from '@/services/auth';

const RESEND_SECONDS = 30;

export default function Otp() {
  const { phone } = useLocalSearchParams<{ phone: string }>();
  const { t } = useTranslation();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [left, setLeft] = useState(RESEND_SECONDS);

  useEffect(() => {
    if (left <= 0) return;
    const id = setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [left]);

  const verify = async () => {
    if (!isValid(otpSchema, code)) return setError(t('errOtp'));
    setError('');
    setLoading(true);
    try {
      await confirmOtp(code); // on success the auth listener redirects to the app
    } catch (e) {
      setError(t(authErrorKey(e)));
    } finally {
      setLoading(false);
    }
  };

  const resend = async () => {
    setError('');
    try {
      await sendOtp(String(phone));
      setLeft(RESEND_SECONDS);
    } catch (e) {
      setError(t(authErrorKey(e)));
    }
  };

  return (
    <AuthShell eyebrow={t('otpEyebrow')} lead={t('otpLead')} accent={t('otpAccent')}>
      <Text style={styles.sub}>{t('otpSentTo', { phone: `+91 ${phone}` })}</Text>
      <TextField label="OTP" value={code} onChangeText={(v) => setCode(v.replace(/\D/g, ''))} keyboardType="number-pad" maxLength={6} autoComplete="sms-otp" textContentType="oneTimeCode" error={error} />
      <Button title={t('verify')} onPress={verify} loading={loading} arrow />
      <Text style={[styles.resend, left > 0 && styles.resendOff]} onPress={left > 0 ? undefined : resend} accessibilityRole="button">
        {left > 0 ? t('resendIn', { s: left }) : t('resend')}
      </Text>
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  sub: { fontFamily: fonts.body, fontSize: 14, color: colors.muted, marginBottom: 20 },
  resend: { fontFamily: fonts.bodySemi, fontSize: 14, color: colors.goldText, textAlign: 'center', marginTop: 20, padding: 8 },
  resendOff: { color: colors.muted },
});
