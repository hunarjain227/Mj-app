import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import ArrowCircle from '@/components/ui/ArrowCircle';
import CategoryCard from '@/components/ui/CategoryCard';
import Eyebrow from '@/components/ui/Eyebrow';
import Heading from '@/components/ui/Heading';
import { colors, fonts } from '@/constants/theme';
import { useCatalogStore } from '@/store/catalogStore';
import { categoryName } from '@/utils/categoryName';
import type { Material } from '@/types';

const TAGS: Record<string, string> = {
  'gold-rings': 'tagRings', 'gold-necklaces': 'tagNecklaces', 'gold-earrings': 'tagEarrings', 'gold-bridal': 'tagBridal',
};

export default function Collections() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const params = useLocalSearchParams<{ material?: string }>();
  const categories = useCatalogStore((s) => s.categories);
  const [material, setMaterial] = useState<Material>('gold');

  useEffect(() => {
    if (params.material === 'gold' || params.material === 'silver') setMaterial(params.material);
  }, [params.material]);

  const list = categories.filter((c) => c.material === material);
  const cardW = Math.floor((width - 48 - 12) / 2);
  const open = (id: string) => router.push({ pathname: '/collection/[id]', params: { id } });

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Eyebrow label={t('editEyebrow')} />
        <View style={{ height: 14 }} />
        <Heading lead={t('editLead')} accent={t('editAccent')} size={32} />

        <View style={styles.tabs} accessibilityRole="tablist">
          {(['gold', 'silver'] as const).map((m) => (
            <Pressable key={m} accessibilityRole="tab" accessibilityState={{ selected: material === m }} onPress={() => setMaterial(m)} style={[styles.tab, material === m && styles.tabOn]}>
              <Text style={[styles.tabText, material === m && styles.tabTextOn]}>{t(`mat_${m}`)}</Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.grid}>
          {list.map((c, i) => (
            <CategoryCard key={c.id} index={i} name={categoryName(c, i18n.language)} tagline={TAGS[c.id] ? t(TAGS[c.id]) : undefined} width={cardW} onPress={() => open(c.id)} />
          ))}
        </View>

        <Pressable onPress={() => open(`all-${material}`)} accessibilityRole="button" style={styles.all}>
          <Text style={styles.allText}>{t(material === 'gold' ? 'allGold' : 'allSilver')}</Text>
          <ArrowCircle color={colors.goldText} size={28} />
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.ivory },
  content: { padding: 24, paddingTop: 28, paddingBottom: 48 },
  tabs: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: colors.line, marginTop: 24 },
  tab: { paddingVertical: 12, marginRight: 28, borderBottomWidth: 2, borderBottomColor: 'transparent', marginBottom: -1 },
  tabOn: { borderBottomColor: colors.gold },
  tabText: { fontFamily: fonts.bodyMedium, fontSize: 14, color: colors.muted },
  tabTextOn: { fontFamily: fonts.bodySemi, color: colors.chocolate },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 24 },
  all: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 60, marginTop: 24, borderTopWidth: 1, borderTopColor: colors.line },
  allText: { fontFamily: fonts.display, fontSize: 18, color: colors.chocolate },
});
