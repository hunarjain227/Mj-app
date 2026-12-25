import { useEffect, useRef, useState } from 'react';
import { FlatList, Pressable, Text, View, StyleSheet, useWindowDimensions } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { colors, fonts, radius } from '@/constants/theme';
import { cldImage } from '@/utils/cloudinary';
import type { Banner } from '@/types';

export default function BannerCarousel({ banners }: { banners: Banner[] }) {
  const { width } = useWindowDimensions();
  const router = useRouter();
  const ref = useRef<FlatList<Banner>>(null);
  const [index, setIndex] = useState(0);
  const w = width - 40;
  const h = Math.round(w * 0.5);

  useEffect(() => {
    if (banners.length < 2) return;
    const id = setInterval(() => {
      setIndex((i) => {
        const next = (i + 1) % banners.length;
        ref.current?.scrollToOffset({ offset: next * (w + 12), animated: true });
        return next;
      });
    }, 5000);
    return () => clearInterval(id);
  }, [banners.length, w]);

  return (
    <View>
      <FlatList
        ref={ref}
        horizontal
        data={banners}
        keyExtractor={(b) => b.id}
        showsHorizontalScrollIndicator={false}
        snapToInterval={w + 12}
        decelerationRate="fast"
        contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }}
        onMomentumScrollEnd={(e) => setIndex(Math.round(e.nativeEvent.contentOffset.x / (w + 12)))}
        renderItem={({ item }) => (
          <Pressable
            disabled={!item.productId}
            accessibilityRole={item.productId ? 'button' : 'image'}
            accessibilityLabel={item.title ?? 'Promotional banner'}
            onPress={() => item.productId && router.push({ pathname: '/product/[id]', params: { id: item.productId } })}
            style={{ width: w, height: h, borderRadius: radius.lg, overflow: 'hidden', backgroundColor: colors.beige }}
          >
            <Image source={{ uri: cldImage(item.imagePublicId, { w: Math.round(w * 2), h: Math.round(h * 2) }) }} style={StyleSheet.absoluteFill} contentFit="cover" transition={300} />
            {item.title ? (
              <LinearGradient colors={['transparent', 'rgba(47,29,21,0.75)']} style={styles.caption}>
                <Text style={styles.captionText}>{item.title}</Text>
              </LinearGradient>
            ) : null}
          </Pressable>
        )}
      />
      {banners.length > 1 ? (
        <View style={styles.dots}>
          {banners.map((b, i) => <View key={b.id} style={[styles.dot, i === index && styles.dotOn]} />)}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  caption: { position: 'absolute', left: 0, right: 0, bottom: 0, padding: 16, paddingTop: 40 },
  captionText: { fontFamily: fonts.displayBold, fontSize: 23, color: colors.cream },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 10 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#CDB89B' },
  dotOn: { width: 18, backgroundColor: colors.chocolate },
});
