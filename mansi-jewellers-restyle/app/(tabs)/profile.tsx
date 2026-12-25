import { useEffect, useState } from 'react';
import { Alert, Text, View, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { updateProfile } from '@react-native-firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Screen from '@/components/ui/Screen';
import Button from '@/components/ui/Button';
import TextField from '@/components/ui/TextField';
import i18n from '@/i18n';
import { colors, fonts } from '@/constants/theme';
import { STORAGE_KEYS } from '@/constants/storage';
import { useAuthStore } from '@/store/authStore';
import { logout, updateProfileFields } from '@/services/auth';
import type { Lang } from '@/types';

export default function Profile() {
  const { t } = useTranslation();
  const { user, profile, setProfile } = useAuthStore();
  const [name, setName] = useState(profile?.name ?? '');
  const [saving, setSaving] = useState(false);

  useEffect(() => setName(profile?.name ?? ''), [profile?.name]);

  if (!user) return null;
  const method = user.providerData[0]?.providerId === 'phone' ? 'Mobile OTP' : 'Email';
  const contact = user.phoneNumber ?? user.email ?? '';
  const initial = (name || contact || 'M').trim().charAt(0).toUpperCase();

  const saveName = async () => {
    const clean = name.trim();
    if (clean.length < 2) return;
    setSaving(true);
    try {
      await updateProfileFields(user.uid, { name: clean });
      await updateProfile(user, { displayName: clean });
      if (profile) setProfile({ ...profile, name: clean });
    } catch {
      Alert.alert(t('appName'), t('errGeneric'));
    } finally {
      setSaving(false);
    }
  };

  const setLang = async (l: Lang) => {
    await i18n.changeLanguage(l);
    await AsyncStorage.setItem(STORAGE_KEYS.language, l);
    updateProfileFields(user.uid, { language: l }).catch(() => undefined);
  };

  const confirmLogout = () =>
    Alert.alert(t('appName'), t('signOutConfirm'), [
      { text: t('cancel'), style: 'cancel' },
      { text: t('signOut'), style: 'destructive', onPress: () => logout() },
    ]);

  return (
    <Screen>
      <View style={styles.head}>
        <View style={styles.avatar}><Text style={styles.avatarText}>{initial}</Text></View>
        <Text style={styles.contact}>{contact}</Text>
        <Text style={styles.method}>{t('signedInWith')}: {method}</Text>
      </View>

      <TextField label={t('addName')} value={name} onChangeText={setName} autoComplete="name" />
      <Button title={t('save')} onPress={saveName} loading={saving} variant="gold" />

      <Text style={styles.section}>{t('language')}</Text>
      <View style={styles.langRow}>
        <View style={{ flex: 1 }}><Button title="English" onPress={() => setLang('en')} variant={i18n.language === 'en' ? 'primary' : 'outline'} /></View>
        <View style={{ flex: 1 }}><Button title="हिन्दी" onPress={() => setLang('hi')} variant={i18n.language === 'hi' ? 'primary' : 'outline'} /></View>
      </View>

      <View style={{ marginTop: 'auto', paddingTop: 32 }}>
        <Button title={t('signOut')} onPress={confirmLogout} variant="outline" />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  head: { alignItems: 'center', marginVertical: 20 },
  avatar: { width: 84, height: 84, borderRadius: 42, backgroundColor: colors.chocolate, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontFamily: fonts.displayBold, fontSize: 33, color: colors.gold },
  contact: { fontFamily: fonts.bodySemi, fontSize: 15, color: colors.chocolate, marginTop: 12 },
  method: { fontFamily: fonts.body, fontSize: 12, color: colors.muted, marginTop: 2 },
  section: { fontFamily: fonts.displayBold, fontSize: 19, color: colors.chocolate, marginTop: 28, marginBottom: 10 },
  langRow: { flexDirection: 'row', gap: 12 },
});
