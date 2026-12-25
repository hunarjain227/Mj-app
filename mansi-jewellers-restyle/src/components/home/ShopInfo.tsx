import { Image, Pressable, Text, View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import ArrowCircle from '@/components/ui/ArrowCircle';
import Button from '@/components/ui/Button';
import Eyebrow from '@/components/ui/Eyebrow';
import Heading from '@/components/ui/Heading';
import { colors, fonts } from '@/constants/theme';
import { APP_CONFIG } from '@/constants/config';
import { useCatalogStore } from '@/store/catalogStore';
import { callNumber, openUrl, openWhatsApp } from '@/utils/contact';

type IconName = React.ComponentProps<typeof Ionicons>['name'];
interface Row { key: string; icon: IconName; title: string; sub: string; onPress?: () => void }

/** Dark "Your next chapter" section: contact rows, enquiry button and footer. */
export default function ShopInfo() {
  const { t } = useTranslation();
  const router = useRouter();
  const s = useCatalogStore((x) => x.settings);

  const rows: Row[] = [
    { key: 'visit', icon: 'location-outline', title: t('visitT'), sub: s.mapsUrl ? t('visitB') : APP_CONFIG.location, onPress: s.mapsUrl ? () => openUrl(s.mapsUrl!) : undefined },
  ];
  if (s.phone) rows.push({ key: 'call', icon: 'call-outline', title: t('callT'), sub: s.phone, onPress: () => callNumber(s.phone!) });
  if (s.whatsappNumber) rows.push({ key: 'wa', icon: 'logo-whatsapp', title: t('whatsapp'), sub: t('waB'), onPress: () => openWhatsApp(s.whatsappNumber!, t('enquiryMsg')) });
  if (s.email) rows.push({ key: 'mail', icon: 'mail-outline', title: s.email, sub: t('mailB'), onPress: () => openUrl(`mailto:${s.email}`) });
  rows.push({ key: 'ig', icon: 'logo-instagram', title: t('instagram'), sub: '@mansi.jewellers_', onPress: () => openUrl(s.instagramUrl ?? APP_CONFIG.instagramUrl) });

  return (
    <View style={styles.wrap}>
      <Eyebrow label={t('contactEyebrow')} onDark />
      <View style={{ height: 14 }} />
      <Heading lead={t('contactLead')} accent={t('contactAccent')} size={36} onDark />
      <Text style={styles.body}>{t('contactBody')}</Text>

      <View style={{ marginTop: 22 }}>
        {rows.map((r) => (
          <Pressable key={r.key} disabled={!r.onPress} onPress={r.onPress} accessibilityRole={r.onPress ? 'button' : 'text'} accessibilityLabel={`${r.title}. ${r.sub}`} style={styles.row}>
            <Ionicons name={r.icon} size={20} color={colors.goldLight} />
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>{r.title}</Text>
              <Text style={styles.rowSub}>{r.sub}</Text>
            </View>
            {r.onPress ? <ArrowCircle size={26} /> : null}
          </Pressable>
        ))}
      </View>

      <View style={{ marginTop: 24 }}>
        <Button title={t('beginEnquiry')} variant="gold" arrow onPress={() => router.push('/enquiry')} />
      </View>

      <View style={styles.footer}>
        <Image source={require('../../../assets/images/logo.png')} style={styles.logo} resizeMode="contain" accessibilityLabel="Mansi Jewellers" />
        <Text style={styles.foot}>{t('footLead')}{'\n'}<Text style={styles.footAccent}>{t('footAccent')}</Text></Text>
        <Text style={styles.copy}>© 2026 MANSI JEWELLERS</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { backgroundColor: colors.ink, padding: 24, paddingTop: 44, paddingBottom: 40, marginTop: 40 },
  body: { fontFamily: fonts.body, fontSize: 14, lineHeight: 22, color: 'rgba(245,237,227,0.78)', marginTop: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 64, borderTopWidth: 1, borderTopColor: 'rgba(227,197,145,0.28)', paddingVertical: 12 },
  rowTitle: { fontFamily: fonts.bodyMedium, fontSize: 14, color: colors.cream },
  rowSub: { fontFamily: fonts.body, fontSize: 12, color: 'rgba(245,237,227,0.62)', marginTop: 2 },
  footer: { marginTop: 36, borderTopWidth: 1, borderTopColor: 'rgba(227,197,145,0.28)', paddingTop: 24, alignItems: 'center', gap: 10 },
  logo: { width: 44, height: 44, backgroundColor: colors.cream, borderRadius: 22 },
  foot: { fontFamily: fonts.display, fontSize: 18, color: colors.cream, textAlign: 'center', lineHeight: 24 },
  footAccent: { fontFamily: fonts.displayItalic, color: colors.gold },
  copy: { fontFamily: fonts.body, fontSize: 10, letterSpacing: 1.5, color: 'rgba(245,237,227,0.5)', marginTop: 6 },
});
