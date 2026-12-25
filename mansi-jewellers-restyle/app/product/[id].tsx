import { useEffect, useRef, useState } from 'react';
import { Alert, FlatList, Pressable, ScrollView, Share, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { usePreventScreenCapture } from 'expo-screen-capture';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import FullScreenViewer from '@/components/gallery/FullScreenViewer';
import ProductCard from '@/components/product/ProductCard';
import Button from '@/components/ui/Button';
import EmptyState from '@/components/ui/EmptyState';
import Skeleton from '@/components/ui/Skeleton';
import { colors, fonts, radius } from '@/constants/theme';
import { useCollection } from '@/hooks/useCollection';
import { queries } from '@/services/catalogue';
import { doc, onSnapshot } from '@react-native-firebase/firestore';
import { db } from '@/services/firebase';
import { logEnquiry, markViewed, setWishlisted } from '@/services/userData';
import { useAuthStore } from '@/store/authStore';
import { useCatalogStore } from '@/store/catalogStore';
import { useUserDataStore } from '@/store/userStore';
import { categoryName } from '@/utils/categoryName';
import { cldImage, cldShareUrl } from '@/utils/cloudinary';
import { openWhatsApp } from '@/utils/contact';
import type { Product } from '@/types';

export default function ProductDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const uid = useAuthStore((s) => s.user?.uid);
  const settings = useCatalogStore((s) => s.settings);
  const categories = useCatalogStore((s) => s.categories);
  const saved = useUserDataStore((s) => s.wishlist.has(String(id)));

  usePreventScreenCapture('product'); // blocks screenshots on Android; iOS support is limited

  const [product, setProduct] = useState<Product | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'missing'>('loading');
  const [page, setPage] = useState(0);
  const [viewer, setViewer] = useState(false);
  const listRef = useRef<FlatList>(null);

  useEffect(() => {
    return onSnapshot(
      doc(db, 'products', String(id)),
      (s) => {
        const d = s.data();
        if (d) { setProduct({ ...(d as object), id: s.id } as Product); setState('ready'); } else setState('missing');
      },
      () => setState('missing'),
    );
  }, [id]);

  useEffect(() => { if (uid && id) markViewed(uid, String(id)); }, [uid, id]);

  const similar = useCollection<Product>(() => (product ? queries.similar(product.category) : null), [product?.category]);

  const galleryH = Math.round(width * 1.1);

  if (state === 'loading') {
    return <SafeAreaView style={styles.safe}><Skeleton width="100%" height={galleryH} radius={0} /></SafeAreaView>;
  }
  if (state === 'missing' || !product) {
    return (
      <SafeAreaView style={styles.safe}>
        <EmptyState title={t('emptyTitle')} actionLabel={t('close')} onAction={() => router.back()} />
      </SafeAreaView>
    );
  }

  const category = categoryName(categories.find((c) => c.id === product.category), i18n.language);
  const chips: string[] = [category, t(`mat_${product.material}`)].filter(Boolean);
  if (product.weightGrams != null) chips.push(`${t('weight')}: ${t('grams', { n: product.weightGrams })}`);
  if (product.size) chips.push(`${t('size')}: ${product.size}`);
  if (product.style) chips.push(`${t('style')}: ${t(product.style)}`);

  const cover = product.images[0];
  const imageLink = cover ? cldShareUrl(cover.publicId) : '';

  const toggleSave = () => {
    if (!uid) return;
    setWishlisted(uid, product.id, !saved).catch(() => Alert.alert(t('appName'), t('errGeneric')));
  };

  const share = () =>
    Share.share({ message: `${t('shareMsg', { name: product.name, code: product.productCode })}${imageLink ? `\n${imageLink}` : ''}` }).catch(() => undefined);

  const enquire = () => {
    if (!settings.whatsappNumber) return Alert.alert(t('appName'), t('notConfigured'));
    const message = `${t('enquiryMsg')}\n${product.name}\n${t('productId')}: ${product.productCode}${imageLink ? `\n${imageLink}` : ''}`;
    if (uid) logEnquiry({ userId: uid, productId: product.id, productCode: product.productCode, message, channel: 'whatsapp', createdAt: Date.now() }).catch(() => undefined);
    openWhatsApp(settings.whatsappNumber, message);
  };

  return (
    <View style={styles.safe}>
      <ScrollView contentContainerStyle={{ paddingBottom: 120 }} showsVerticalScrollIndicator={false}>
        <View style={{ height: galleryH, backgroundColor: colors.beige }}>
          <FlatList
            ref={listRef}
            horizontal
            pagingEnabled
            data={product.images}
            keyExtractor={(i) => i.publicId}
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={(e) => setPage(Math.round(e.nativeEvent.contentOffset.x / width))}
            renderItem={({ item }) => (
              <Pressable onPress={() => setViewer(true)} accessibilityRole="imagebutton" accessibilityLabel={t('openImage')}>
                <Image source={{ uri: cldImage(item.publicId, { w: Math.round(width * 2) }) }} style={{ width, height: galleryH }} contentFit="cover" transition={250} />
              </Pressable>
            )}
          />
          <View style={styles.frame} pointerEvents="none" />
          {product.images.length > 1 ? (
            <View style={styles.dots} pointerEvents="none">
              {product.images.map((i, k) => <View key={i.publicId} style={[styles.dot, k === page && styles.dotOn]} />)}
            </View>
          ) : null}
          <SafeAreaView edges={['top']} style={styles.overlay} pointerEvents="box-none">
            <View style={styles.overlayRow} pointerEvents="box-none">
              <RoundButton icon="chevron-back" label={t('close')} onPress={() => router.back()} />
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <RoundButton icon="share-outline" label={t('share')} onPress={share} />
                <RoundButton icon={saved ? 'heart' : 'heart-outline'} color={saved ? colors.goldDeep : colors.chocolate} label={t(saved ? 'wishlistRemove' : 'wishlistAdd')} onPress={toggleSave} />
              </View>
            </View>
          </SafeAreaView>
        </View>

        <View style={styles.body}>
          <Text style={styles.name} accessibilityRole="header">{product.name}</Text>
          <Text style={styles.code}>{t('productId')} {product.productCode}</Text>
          <View style={styles.chips}>{chips.map((c) => <View key={c} style={styles.chip}><Text style={styles.chipText}>{c}</Text></View>)}</View>
          {!product.isAvailable ? <Text style={styles.unavailable}>{t('unavailable')}</Text> : null}
          {product.description ? <Text style={styles.desc}>{product.description}</Text> : null}
        </View>

        {similar.data.filter((p) => p.id !== product.id).length > 0 ? (
          <View style={{ marginTop: 8 }}>
            <Text style={[styles.section, { paddingHorizontal: 20 }]}>{t('similar')}</Text>
            <FlatList
              horizontal
              showsHorizontalScrollIndicator={false}
              data={similar.data.filter((p) => p.id !== product.id)}
              keyExtractor={(p) => p.id}
              contentContainerStyle={{ paddingHorizontal: 20, gap: 14 }}
              renderItem={({ item }) => <ProductCard product={item} width={150} />}
            />
          </View>
        ) : null}
      </ScrollView>

      <SafeAreaView edges={['bottom']} style={styles.cta}>
        <Button title={t('enquireWhatsApp')} onPress={enquire} variant="gold" arrow />
      </SafeAreaView>

      <FullScreenViewer visible={viewer} images={product.images} startIndex={page} onClose={() => setViewer(false)} />
    </View>
  );
}

function RoundButton({ icon, label, onPress, color = colors.chocolate }: { icon: React.ComponentProps<typeof Ionicons>['name']; label: string; onPress: () => void; color?: string }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={styles.round}>
      <Ionicons name={icon} size={22} color={color} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.cream },
  overlay: { position: 'absolute', top: 0, left: 0, right: 0 },
  overlayRow: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 8 },
  round: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.ivory, alignItems: 'center', justifyContent: 'center' },
  frame: { position: 'absolute', left: 14, right: 14, top: 14, bottom: 14, borderWidth: 1, borderColor: 'rgba(250,248,244,0.55)' },
  dots: { position: 'absolute', bottom: 14, left: 0, right: 0, flexDirection: 'row', justifyContent: 'center', gap: 6 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.7)' },
  dotOn: { width: 18, backgroundColor: colors.chocolate },
  body: { padding: 20 },
  name: { fontFamily: fonts.displayBold, fontSize: 28, color: colors.chocolate, lineHeight: 36 },
  code: { fontFamily: fonts.body, fontSize: 12, color: colors.muted, marginTop: 4 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14 },
  chip: { borderWidth: 1, borderColor: '#B9A58F', borderRadius: radius.sm, paddingHorizontal: 12, height: 30, justifyContent: 'center' },
  chipText: { fontFamily: fonts.bodyMedium, fontSize: 10, letterSpacing: 0.8, color: colors.chocolate, textTransform: 'uppercase' },
  unavailable: { fontFamily: fonts.bodySemi, fontSize: 13, color: colors.danger, marginTop: 12 },
  desc: { fontFamily: fonts.body, fontSize: 14, lineHeight: 22, color: colors.muted, marginTop: 14 },
  section: { fontFamily: fonts.displayBold, fontSize: 21, color: colors.chocolate, marginBottom: 10 },
  cta: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 20, paddingTop: 12, paddingBottom: 12, backgroundColor: colors.cream, borderTopWidth: 1, borderTopColor: colors.line },
});
