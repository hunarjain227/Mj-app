import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import Button from '@/components/ui/Button';
import Eyebrow from '@/components/ui/Eyebrow';
import Heading from '@/components/ui/Heading';
import TextField from '@/components/ui/TextField';
import { colors, fonts, radius } from '@/constants/theme';
import { logEnquiry } from '@/services/userData';
import { useAuthStore } from '@/store/authStore';
import { useCatalogStore } from '@/store/catalogStore';
import { openWhatsApp } from '@/utils/contact';

const OCCASIONS = ['wedding', 'engagement', 'festival', 'daily', 'other'] as const;

export default function Enquiry() {
  const { t } = useTranslation();
  const router = useRouter();
  const { user, profile } = useAuthStore();
  const whatsapp = useCatalogStore((s) => s.settings.whatsappNumber);

  const [name, setName] = useState(profile?.name ?? '');
  const [occasion, setOccasion] = useState<(typeof OCCASIONS)[number] | ''>('');
  const [contact, setContact] = useState(user?.phoneNumber ?? user?.email ?? '');
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState('');
  const [failed, setFailed] = useState(false);

  const submit = async () => {
    const next: Record<string, string> = {};
    if (name.trim().length < 2) next.name = t('errName');
    if (contact.trim().length < 5) next.contact = t('errContact');
    setErrors(next);
    if (Object.keys(next).length || !user) return;

    const message = [
      `${t('enqName')}: ${name.trim()}`,
      occasion ? `${t('enqOccasion')}: ${t(`occ_${occasion}`)}` : '',
      `${t('enqContact')}: ${contact.trim()}`,
      note.trim() ? `${t('enqNote')}: ${note.trim()}` : '',
    ].filter(Boolean).join('\n').slice(0, 1000);

    setSending(true);
    setFailed(false);
    try {
      await logEnquiry({ userId: user.uid, message, channel: 'form', createdAt: Date.now() });
      setSent(message);
    } catch {
      setFailed(true);
    } finally {
      setSending(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.bar}>
        <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel={t('close')} hitSlop={12} style={styles.close}>
          <Ionicons name="close" size={24} color={colors.chocolate} />
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {sent ? (
          <View>
            <Eyebrow label={t('enqEyebrow')} />
            <View style={{ height: 14 }} />
            <Heading lead={t('enqThanksLead')} accent={t('enqThanksAccent')} size={34} />
            <Text style={styles.body}>{t('enqThanksBody')}</Text>
            <View style={{ gap: 12, marginTop: 28 }}>
              {whatsapp ? <Button title={t('enqWhatsApp')} variant="gold" arrow onPress={() => openWhatsApp(whatsapp, `${t('enquiryMsg')}\n${sent}`)} /> : null}
              <Button title={t('enqDone')} variant="outline" onPress={() => router.back()} />
            </View>
          </View>
        ) : (
          <View>
            <Eyebrow label={t('enqEyebrow')} />
            <View style={{ height: 14 }} />
            <Heading lead={t('enqLead')} accent={t('enqAccent')} size={34} />
            <View style={{ height: 24 }} />
            <TextField label={t('enqName')} placeholder={t('enqNamePh')} value={name} onChangeText={setName} autoComplete="name" error={errors.name} />
            <Text style={styles.fieldLabel}>{t('enqOccasion').toUpperCase()}</Text>
            <View style={styles.chips}>
              {OCCASIONS.map((o) => (
                <Pressable key={o} accessibilityRole="radio" accessibilityState={{ selected: occasion === o }} onPress={() => setOccasion(occasion === o ? '' : o)} style={[styles.chip, occasion === o && styles.chipOn]}>
                  <Text style={[styles.chipText, occasion === o && styles.chipTextOn]}>{t(`occ_${o}`)}</Text>
                </Pressable>
              ))}
            </View>
            <TextField label={t('enqContact')} placeholder={t('enqContactPh')} value={contact} onChangeText={setContact} autoCapitalize="none" error={errors.contact} />
            <TextField label={t('enqNote')} placeholder={t('enqNotePh')} value={note} onChangeText={setNote} multiline maxLength={500} />
            {failed ? <Text style={styles.err} accessibilityLiveRegion="polite">{t('errGeneric')}</Text> : null}
            <Button title={t('enqSubmit')} variant="gold" arrow onPress={submit} loading={sending} />
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.cream },
  bar: { alignItems: 'flex-end', paddingHorizontal: 12, paddingTop: 4 },
  close: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  content: { padding: 24, paddingTop: 8, paddingBottom: 48 },
  body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 24, color: colors.muted, marginTop: 16 },
  fieldLabel: { fontFamily: fonts.bodyMedium, fontSize: 10, letterSpacing: 1.4, color: colors.chocolate, marginBottom: 10 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 22 },
  chip: { minHeight: 38, paddingHorizontal: 14, borderWidth: 1, borderColor: '#B9A58F', borderRadius: radius.sm, justifyContent: 'center' },
  chipOn: { backgroundColor: colors.chocolate, borderColor: colors.chocolate },
  chipText: { fontFamily: fonts.bodyMedium, fontSize: 13, color: colors.chocolate },
  chipTextOn: { color: colors.cream },
  err: { fontFamily: fonts.bodyMedium, fontSize: 13, color: colors.danger, marginBottom: 12 },
});
