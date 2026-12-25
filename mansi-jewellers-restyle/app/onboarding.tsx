import { useRef, useState } from 'react';
import { ImageBackground, Image, View, FlatList, StyleSheet, useWindowDimensions, NativeSyntheticEvent, NativeScrollEvent, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Button from '@/components/ui/Button';
import Eyebrow from '@/components/ui/Eyebrow';
import Heading from '@/components/ui/Heading';
import { colors, fonts } from '@/constants/theme';
import { STORAGE_KEYS } from '@/constants/storage';
import { useAuthStore } from '@/store/authStore';

const SLIDES = ['s1', 's2', 's3'] as const;

export default function Onboarding() {
  const { width } = useWindowDimensions();
  const { t } = useTranslation();
  const router = useRouter();
  const listRef = useRef<FlatList>(null);
  const [index, setIndex] = useState(0);
  const last = index === SLIDES.length - 1;

  const finish = async () => {
    await AsyncStorage.setItem(STORAGE_KEYS.onboarded, '1');
    useAuthStore.getState().setOnboarded(true);
    router.replace('/(auth)/login');
  };

  const onScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => setIndex(Math.round(e.nativeEvent.contentOffset.x / width));
  const next = () => (last ? finish() : listRef.current?.scrollToIndex({ index: index + 1 }));

  return (
    <View style={styles.root}>
      <ImageBackground source={require('../assets/images/hero.jpg')} style={StyleSheet.absoluteFill} resizeMode="cover">
        <LinearGradient colors={['rgba(34,20,15,0.1)', 'rgba(34,20,15,0.55)', colors.ink]} locations={[0, 0.45, 0.85]} style={StyleSheet.absoluteFill} />
      </ImageBackground>
      <SafeAreaView style={{ flex: 1 }}>
        <View style={styles.top}>
          <View style={styles.disc}><Image source={require('../assets/images/logo.png')} style={styles.logo} resizeMode="contain" accessibilityLabel="Mansi Jewellers" /></View>
          {!last ? <Text style={styles.skip} onPress={finish} accessibilityRole="button">{t('skip')}</Text> : null}
        </View>
        <View style={{ flex: 1 }} />
        <FlatList
          ref={listRef}
          style={{ flexGrow: 0 }}
          data={SLIDES}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          keyExtractor={(s) => s}
          onMomentumScrollEnd={onScrollEnd}
          renderItem={({ item, index: i }) => (
            <View style={[styles.slide, { width }]}>
              <Eyebrow number={`0${i + 1}`} label={t('tagline')} onDark />
              <View style={{ height: 14 }} />
              <Heading lead={t(`${item}Lead`)} accent={t(`${item}Accent`)} size={38} onDark />
              <Text style={styles.body}>{t(`${item}Body`)}</Text>
            </View>
          )}
        />
        <View style={styles.footer}>
          <View style={styles.dots}>{SLIDES.map((s, i) => <View key={s} style={[styles.dot, i === index && styles.dotOn]} />)}</View>
          <Button title={last ? t('getStarted') : t('next')} onPress={next} variant="gold" arrow />
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.ink },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 24, paddingTop: 8 },
  disc: { width: 48, height: 48, borderRadius: 24, backgroundColor: colors.cream, alignItems: 'center', justifyContent: 'center' },
  logo: { width: 36, height: 36 },
  skip: { fontFamily: fonts.bodySemi, fontSize: 13, color: colors.cream, padding: 10 },
  slide: { paddingHorizontal: 24, paddingBottom: 12 },
  body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 23, color: 'rgba(245,237,227,0.85)', marginTop: 16 },
  footer: { paddingHorizontal: 24, paddingBottom: 20, gap: 20 },
  dots: { flexDirection: 'row', gap: 8 },
  dot: { width: 8, height: 2, backgroundColor: 'rgba(245,237,227,0.4)' },
  dotOn: { width: 28, backgroundColor: colors.gold },
});
