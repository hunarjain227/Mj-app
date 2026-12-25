import { FlatList, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import ProductCard from '@/components/product/ProductCard';
import EmptyState from '@/components/ui/EmptyState';
import Skeleton from '@/components/ui/Skeleton';
import { colors, fonts } from '@/constants/theme';
import { useCollection } from '@/hooks/useCollection';
import { queries } from '@/services/catalogue';
import { useCatalogStore } from '@/store/catalogStore';
import { categoryName } from '@/utils/categoryName';
import type { Product } from '@/types';

export default function CollectionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const categories = useCatalogStore((s) => s.categories);

  const isAll = id === 'all-gold' || id === 'all-silver';
  const title = isAll
    ? t(id === 'all-gold' ? 'allGold' : 'allSilver')
    : categoryName(categories.find((c) => c.id === id), i18n.language) || t('collectionsTitle');

  const { data, loading, error, retry } = useCollection<Product>(
    () => (isAll ? queries.byMaterial(id === 'all-gold' ? 'gold' : 'silver') : queries.byCategory(String(id))),
    [id],
  );

  const gap = 14;
  const cardW = Math.floor((width - 40 - gap) / 2);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.bar}>
        <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel={t('close')} hitSlop={12} style={styles.back}>
          <Ionicons name="chevron-back" size={24} color={colors.chocolate} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={styles.title} numberOfLines={1} accessibilityRole="header">{title}</Text>
          {!loading && !error ? <Text style={styles.count}>{t('designsCount', { count: data.length })}</Text> : null}
        </View>
      </View>

      {loading ? (
        <View style={styles.skelGrid}>{[0, 1, 2, 3].map((i) => <Skeleton key={i} width={cardW} height={Math.round(cardW * 1.15) + 40} />)}</View>
      ) : error ? (
        <EmptyState title={t('loadError')} actionLabel={t('retry')} onAction={retry} />
      ) : data.length === 0 ? (
        <EmptyState title={t('emptyTitle')} body={t('emptyBody')} />
      ) : (
        <FlatList
          data={data}
          numColumns={2}
          keyExtractor={(p) => p.id}
          columnWrapperStyle={{ gap, paddingHorizontal: 20 }}
          contentContainerStyle={{ gap: 18, paddingBottom: 40, paddingTop: 6 }}
          renderItem={({ item }) => <ProductCard product={item} width={cardW} />}
          initialNumToRender={8}
          windowSize={7}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.cream },
  bar: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 10 },
  back: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  title: { fontFamily: fonts.displayBold, fontSize: 25, color: colors.chocolate },
  count: { fontFamily: fonts.body, fontSize: 12, color: colors.muted },
  skelGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, paddingHorizontal: 20, paddingTop: 10 },
});
