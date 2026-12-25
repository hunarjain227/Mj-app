import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Image, ImageBackground, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { doc, onSnapshot } from '@react-native-firebase/firestore';
import BannerCarousel from '@/components/home/BannerCarousel';
import ShopInfo from '@/components/home/ShopInfo';
import ProductRail from '@/components/product/ProductRail';
import ProductCard from '@/components/product/ProductCard';
import Button from '@/components/ui/Button';
import CategoryCard from '@/components/ui/CategoryCard';
import Eyebrow from '@/components/ui/Eyebrow';
import Heading from '@/components/ui/Heading';
import ArrowCircle from '@/components/ui/ArrowCircle';
import { colors, fonts } from '@/constants/theme';
import { useCollection } from '@/hooks/useCollection';
import { queries } from '@/services/catalogue';
import { db } from '@/services/firebase';
import { useAuthStore } from '@/store/authStore';
import { useCatalogStore } from '@/store/catalogStore';
import { categoryName } from '@/utils/categoryName';
import type { Banner, Category, Product } from '@/types';

const EDIT: { id: string; tag: string }[] = [
  { id: 'gold-rings', tag: 'tagRings' },
  { id: 'gold-necklaces', tag: 'tagNecklaces' },
  { id: 'gold-earrings', tag: 'tagEarrings' },
  { id: 'gold-bridal', tag: 'tagBridal' },
];

export default function Home() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const profile = useAuthStore((s) => s.profile);
  const designId = useCatalogStore((s) => s.settings.designOfTheDayId);
  const categories = useCatalogStore((s) => s.categories);
  const [designOfDay, setDesignOfDay] = useState<Product | null>(null);
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  const storyY = useRef(0);

  const banners = useCollection<Banner>(() => queries.banners(), []);
  const fresh = useCollection<Product>(() => queries.newArrivals(), []);
  const featured = useCollection<Product>(() => queries.featured(), []);
  const bridal = useCollection<Product>(() => queries.bridal(), []);
  const everyday = useCollection<Product>(() => queries.everyday(), []);

  useEffect(() => {
    if (!designId) { setDesignOfDay(null); return; }
    return onSnapshot(
      doc(db, 'products', designId),
      (s) => { const d = s.data(); setDesignOfDay(d ? ({ ...(d as object), id: s.id } as Product) : null); },
      () => setDesignOfDay(null),
    );
  }, [designId]);

  const sortedBanners = [...banners.data].sort((a, b) => a.order - b.order);
  const heroH = Math.min(Math.round(width * 1.5), 640);
  const cardW = Math.floor((width - 48 - 12) / 2);
  const open = (id: string) => router.push({ pathname: '/collection/[id]', params: { id } });
  const edit = EDIT.map((e) => ({ ...e, cat: categories.find((c) => c.id === e.id) })).filter((e): e is { id: string; tag: string; cat: Category } => !!e.cat);

  return (
    <ScrollView ref={scroller} style={styles.root} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 0 }}>
      {/* HERO */}
      <ImageBackground source={require('../../assets/images/hero.jpg')} style={{ height: heroH, backgroundColor: colors.ink }} resizeMode="cover">
        <LinearGradient colors={['rgba(34,20,15,0.55)', 'rgba(34,20,15,0.05)', 'rgba(34,20,15,0.75)', colors.ink]} locations={[0, 0.3, 0.7, 1]} style={StyleSheet.absoluteFill} />
        <SafeAreaView edges={['top']} style={styles.heroTop}>
          <View style={styles.brandRow}>
            <View style={styles.disc}><Image source={require('../../assets/images/logo.png')} style={styles.logo} resizeMode="contain" accessibilityLabel="Mansi Jewellers" /></View>
            <View>
              <Text style={styles.brand}>Mansi</Text>
              <Text style={styles.brandSub}>JEWELLERS</Text>
            </View>
          </View>
          <Text style={styles.hello}>{t('greeting')}{profile?.name ? `, ${profile.name.split(' ')[0]}` : ''}</Text>
        </SafeAreaView>
        <View style={styles.heroBody}>
          <Eyebrow label={t('heroKicker')} onDark />
          <View style={{ height: 14 }} />
          <Heading lead={t('heroLead')} accent={t('heroAccent')} size={40} onDark />
          <Text style={styles.heroText}>{t('heroBody')}</Text>
          <View style={styles.heroActions}>
            <View style={{ flex: 1 }}><Button title={t('discoverCollection')} variant="gold" arrow onPress={() => router.navigate('/(tabs)/collections')} /></View>
          </View>
          <Pressable onPress={() => scroller.current?.scrollTo({ y: storyY.current, animated: true })} accessibilityRole="button" style={styles.meet}>
            <Text style={styles.meetText}>{t('meetHouse')}</Text>
            <Ionicons name="arrow-down" size={14} color={colors.cream} />
          </Pressable>
        </View>
      </ImageBackground>

      {sortedBanners.length > 0 ? <View style={{ backgroundColor: colors.cream, paddingTop: 24 }}><BannerCarousel banners={sortedBanners} /></View> : null}

      {/* OUR STORY */}
      <View style={styles.story} onLayout={(e) => { storyY.current = e.nativeEvent.layout.y; }}>
        <Eyebrow number="01" label={t('storyEyebrow')} />
        <View style={{ height: 16 }} />
        <Heading lead={t('storyLead')} accent={t('storyAccent')} size={32} />
        <Text style={styles.para}>{t('storyBody')}</Text>
        <View style={styles.quote}>
          <View style={styles.quoteIcon}><Ionicons name="diamond-outline" size={20} color={colors.goldText} /></View>
          <Text style={styles.quoteText}>“{t('quote')}”</Text>
          <Text style={styles.quoteBy}>{t('quoteBy')}</Text>
        </View>
      </View>

      {/* THE EDIT */}
      {edit.length > 0 ? (
        <View style={styles.edit}>
          <Eyebrow label={t('editEyebrow')} />
          <View style={{ height: 14 }} />
          <Heading lead={t('editLead')} accent={t('editAccent')} size={32} />
          <View style={styles.grid}>
            {edit.map((e, i) => (
              <CategoryCard key={e.id} index={i} name={categoryName(e.cat, i18n.language)} tagline={t(e.tag)} width={cardW} onPress={() => open(e.id)} />
            ))}
          </View>
          <View style={{ marginTop: 20 }}>
            {(['gold', 'silver'] as const).map((m) => (
              <Pressable key={m} onPress={() => open(`all-${m}`)} accessibilityRole="button" style={styles.allRow}>
                <Text style={styles.allText}>{t(m === 'gold' ? 'allGold' : 'allSilver')}</Text>
                <ArrowCircle color={colors.goldText} size={28} />
              </Pressable>
            ))}
          </View>
        </View>
      ) : null}

      {/* FROM THE COLLECTION (live catalogue) */}
      <View style={styles.collection}>
        <View style={{ paddingHorizontal: 24 }}>
          <Eyebrow number="02" label={t('catalogueEyebrow')} />
          <View style={{ height: 14 }} />
          <Heading lead={t('catalogueLead')} accent={t('catalogueAccent')} size={32} />
        </View>
        <ProductRail title={t('newArrivals')} products={fresh.data} loading={fresh.loading} />
        {designOfDay ? (
          <View style={styles.dod}>
            <Text style={styles.railTitle}>{t('designOfDay')}</Text>
            <ProductCard product={designOfDay} width={200} />
          </View>
        ) : null}
        <ProductRail title={t('featured')} products={featured.data} loading={featured.loading} />
        <ProductRail title={t('bridal')} products={bridal.data} loading={bridal.loading} onSeeAll={() => open('gold-bridal')} />
        <ProductRail title={t('everyday')} products={everyday.data} loading={everyday.loading} />
      </View>

      {/* THE MANSI WAY */}
      <View style={styles.way}>
        <Eyebrow label={t('wayEyebrow')} />
        <View style={{ height: 14 }} />
        <Heading lead={t('wayLead')} accent={t('wayAccent')} size={32} />
        <Text style={styles.para}>{t('wayBody')}</Text>
        <View style={styles.photo}>
          <Image source={require('../../assets/images/hero.jpg')} style={StyleSheet.absoluteFill} resizeMode="cover" accessibilityLabel="" />
          <View style={styles.frame} pointerEvents="none" />
          <Text style={styles.photoCap}>01  {t('patience').toUpperCase()}</Text>
        </View>
        {([['shield-checkmark-outline', 'trust'], ['sparkles-outline', 'quiet'], ['calendar-outline', 'moment']] as const).map(([icon, k]) => (
          <View key={k} style={styles.point}>
            <Ionicons name={icon} size={20} color={colors.chocolate} />
            <View style={{ flex: 1 }}>
              <Text style={styles.pointT}>{t(`${k}T`)}</Text>
              <Text style={styles.pointB}>{t(`${k}B`)}</Text>
            </View>
          </View>
        ))}
      </View>

      <ShopInfo />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.cream },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 24, paddingTop: 8 },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  disc: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.cream, alignItems: 'center', justifyContent: 'center' },
  logo: { width: 30, height: 30 },
  brand: { fontFamily: fonts.display, fontSize: 20, color: colors.cream, lineHeight: 22 },
  brandSub: { fontFamily: fonts.bodyMedium, fontSize: 8, letterSpacing: 3, color: colors.gold },
  hello: { fontFamily: fonts.body, fontSize: 12, color: colors.cream },
  heroBody: { position: 'absolute', left: 24, right: 24, bottom: 28 },
  heroText: { fontFamily: fonts.body, fontSize: 14, lineHeight: 21, color: 'rgba(245,237,227,0.85)', marginTop: 14 },
  heroActions: { flexDirection: 'row', marginTop: 20 },
  meet: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 16, alignSelf: 'flex-start', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.gold },
  meetText: { fontFamily: fonts.bodySemi, fontSize: 11, letterSpacing: 1.4, color: colors.cream },
  story: { backgroundColor: colors.cream, padding: 24, paddingTop: 48, paddingBottom: 44 },
  para: { fontFamily: fonts.body, fontSize: 14, lineHeight: 23, color: colors.muted, marginTop: 16 },
  quote: { marginTop: 28, borderTopWidth: 1, borderTopColor: colors.line, paddingTop: 22, alignItems: 'flex-start', gap: 12 },
  quoteIcon: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: colors.gold, alignItems: 'center', justifyContent: 'center' },
  quoteText: { fontFamily: fonts.displayItalic, fontSize: 21, lineHeight: 29, color: colors.chocolate },
  quoteBy: { fontFamily: fonts.bodyMedium, fontSize: 10, letterSpacing: 1.6, color: colors.muted },
  edit: { backgroundColor: colors.ivory, padding: 24, paddingTop: 48, paddingBottom: 40 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 24 },
  allRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 56, borderTopWidth: 1, borderTopColor: colors.line },
  allText: { fontFamily: fonts.display, fontSize: 18, color: colors.chocolate },
  collection: { backgroundColor: colors.cream, paddingTop: 48, paddingBottom: 12 },
  dod: { marginTop: 24, paddingHorizontal: 24 },
  railTitle: { fontFamily: fonts.display, fontSize: 21, color: colors.chocolate, marginBottom: 10 },
  way: { backgroundColor: colors.beige, padding: 24, paddingTop: 48, paddingBottom: 44 },
  photo: { height: 320, marginTop: 24, backgroundColor: colors.ink, overflow: 'hidden' },
  frame: { position: 'absolute', left: 12, right: 12, top: 12, bottom: 12, borderWidth: 1, borderColor: 'rgba(227,197,145,0.6)' },
  photoCap: { position: 'absolute', left: 24, bottom: 22, fontFamily: fonts.bodyMedium, fontSize: 10, letterSpacing: 1.8, color: colors.cream },
  point: { flexDirection: 'row', gap: 14, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: '#CDB89B' },
  pointT: { fontFamily: fonts.bodySemi, fontSize: 11, letterSpacing: 1.2, color: colors.chocolate, textTransform: 'uppercase' },
  pointB: { fontFamily: fonts.body, fontSize: 13, color: colors.muted, marginTop: 3 },
});
