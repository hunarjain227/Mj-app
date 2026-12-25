import { ReactNode } from 'react';
import { FlatList, Pressable, Text, View, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import ProductCard from './ProductCard';
import Skeleton from '@/components/ui/Skeleton';
import { colors, fonts } from '@/constants/theme';
import type { Product } from '@/types';

interface Props {
  title: string;
  products: Product[];
  loading: boolean;
  onSeeAll?: () => void;
  header?: ReactNode;
}

const CARD = 150;

/** Horizontal section. Hidden when loaded and empty, so the Home page never shows blank sections. */
export default function ProductRail({ title, products, loading, onSeeAll }: Props) {
  const { t } = useTranslation();
  if (!loading && products.length === 0) return null;
  return (
    <View style={styles.section}>
      <View style={styles.head}>
        <Text style={styles.title} accessibilityRole="header">{title}</Text>
        {onSeeAll ? <Pressable onPress={onSeeAll} accessibilityRole="button" hitSlop={8}><Text style={styles.link}>{t('seeAll')}</Text></Pressable> : null}
      </View>
      {loading ? (
        <View style={styles.row}>{[0, 1, 2].map((i) => <Skeleton key={i} width={CARD} height={Math.round(CARD * 1.15) + 40} />)}</View>
      ) : (
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={products}
          keyExtractor={(p) => p.id}
          contentContainerStyle={styles.row}
          renderItem={({ item }) => <ProductCard product={item} width={CARD} />}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginTop: 22 },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', paddingHorizontal: 20, marginBottom: 10 },
  title: { fontFamily: fonts.displayBold, fontSize: 21, color: colors.chocolate },
  link: { fontFamily: fonts.bodySemi, fontSize: 12, color: colors.muted },
  row: { paddingHorizontal: 20, gap: 14, flexDirection: 'row' },
});
