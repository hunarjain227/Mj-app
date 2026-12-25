import { Pressable, Text, View, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { colors, fonts, radius } from '@/constants/theme';
import { cldImage } from '@/utils/cloudinary';
import type { Product } from '@/types';

export default function ProductCard({ product, width }: { product: Product; width: number }) {
  const router = useRouter();
  const { t } = useTranslation();
  const cover = product.images[0];
  const height = Math.round(width * 1.15);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${product.name}, ${t('productId')} ${product.productCode}`}
      onPress={() => router.push({ pathname: '/product/[id]', params: { id: product.id } })}
      style={({ pressed }) => [{ width, opacity: pressed ? 0.85 : 1 }]}
    >
      <View style={[styles.imageWrap, { height }]}>
        {cover ? (
          <Image source={{ uri: cldImage(cover.publicId, { w: Math.round(width * 2), h: Math.round(height * 2) }) }} style={StyleSheet.absoluteFill} contentFit="cover" transition={250} recyclingKey={product.id} />
        ) : null}
        {product.isNew ? <View style={styles.badge}><Text style={styles.badgeText}>{t('newBadge')}</Text></View> : null}
        {!product.isAvailable ? <View style={styles.dim}><Text style={styles.dimText}>{t('unavailable')}</Text></View> : null}
      </View>
      <Text style={styles.name} numberOfLines={1}>{product.name}</Text>
      <Text style={styles.code}>{t('productId')} {product.productCode}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  imageWrap: { borderRadius: radius.md, overflow: 'hidden', backgroundColor: colors.beige },
  badge: { position: 'absolute', left: 8, top: 8, backgroundColor: colors.gold, borderRadius: 2, paddingHorizontal: 10, paddingVertical: 3 },
  badgeText: { fontFamily: fonts.bodySemi, fontSize: 10, color: colors.chocolate },
  dim: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: 'rgba(74,48,37,0.55)', alignItems: 'center', justifyContent: 'center', padding: 8 },
  dimText: { fontFamily: fonts.bodySemi, fontSize: 12, color: colors.cream, textAlign: 'center' },
  name: { fontFamily: fonts.display, fontSize: 16, color: colors.chocolate, marginTop: 8 },
  code: { fontFamily: fonts.bodyMedium, fontSize: 9, letterSpacing: 1, color: colors.muted, marginTop: 3, textTransform: 'uppercase' },
});
