import { useEffect, useState } from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import Animated, {
  Easing, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withTiming,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import ShimmerView from '@/components/ui/ShimmerView';
import { colors, fonts } from '@/constants/theme';
import { useAuthStore } from '@/store/authStore';

const SPLASH_MS = 2800;

export default function Splash() {
  const router = useRouter();
  const { t } = useTranslation();
  const { user, initializing, onboarded } = useAuthStore();
  const [timerDone, setTimerDone] = useState(false);

  const logo = useSharedValue(0);
  const title = useSharedValue(0);
  const line = useSharedValue(0);
  const tag = useSharedValue(0);
  const glow = useSharedValue(0.4);

  useEffect(() => {
    const out = Easing.out(Easing.cubic);
    logo.value = withTiming(1, { duration: 900, easing: out });
    title.value = withDelay(700, withTiming(1, { duration: 700, easing: out }));
    line.value = withDelay(1100, withTiming(1, { duration: 600, easing: out }));
    tag.value = withDelay(1400, withTiming(1, { duration: 700 }));
    glow.value = withRepeat(withSequence(withTiming(1, { duration: 1200 }), withTiming(0.4, { duration: 1200 })), -1, false);
    const id = setTimeout(() => setTimerDone(true), SPLASH_MS);
    return () => clearTimeout(id);
  }, [logo, title, line, tag, glow]);

  useEffect(() => {
    if (!timerDone || initializing || onboarded === null) return;
    if (!onboarded) router.replace('/onboarding');
    else if (user) router.replace('/(tabs)');
    else router.replace('/(auth)/login');
  }, [timerDone, initializing, onboarded, user, router]);

  const logoStyle = useAnimatedStyle(() => ({ opacity: logo.value, transform: [{ scale: 0.8 + 0.2 * logo.value }] }));
  const glowStyle = useAnimatedStyle(() => ({ opacity: glow.value * logo.value, transform: [{ scale: 1 + 0.08 * glow.value }] }));
  const titleStyle = useAnimatedStyle(() => ({ opacity: title.value, transform: [{ translateY: 12 * (1 - title.value) }] }));
  const lineStyle = useAnimatedStyle(() => ({ width: 64 * line.value }));
  const tagStyle = useAnimatedStyle(() => ({ opacity: tag.value }));

  return (
    <LinearGradient colors={['#4A2D20', colors.chocolate, colors.ink]} style={styles.container}>
      <View style={styles.center}>
        <Animated.View style={[styles.glow, glowStyle]} />
        <Animated.View style={logoStyle}>
          <ShimmerView size={150}>
            <View style={styles.disc}>
              <Image source={require('../assets/images/logo.png')} style={styles.logo} resizeMode="contain" accessibilityLabel="Mansi Jewellers logo" />
            </View>
          </ShimmerView>
        </Animated.View>
      </View>
      <Animated.Text style={[styles.brand, titleStyle]}>Mansi</Animated.Text>
      <Animated.Text style={[styles.brandSub, titleStyle]}>JEWELLERS</Animated.Text>
      <Animated.View style={[styles.line, lineStyle]} />
      <Animated.Text style={[styles.tagline, tagStyle]}>{t('heroLead')} {t('heroAccent')}</Animated.Text>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  center: { alignItems: 'center', justifyContent: 'center', marginBottom: 28 },
  glow: { position: 'absolute', width: 190, height: 190, borderRadius: 95, backgroundColor: 'rgba(214,183,122,0.28)' },
  disc: { width: 150, height: 150, borderRadius: 75, backgroundColor: colors.cream, alignItems: 'center', justifyContent: 'center' },
  logo: { width: 112, height: 112 },
  brand: { fontFamily: fonts.display, fontSize: 40, color: colors.cream },
  brandSub: { fontFamily: fonts.bodyMedium, fontSize: 12, letterSpacing: 7, color: colors.gold, marginTop: 2 },
  line: { height: 1, backgroundColor: colors.gold, marginVertical: 18 },
  tagline: { fontFamily: fonts.displayItalic, fontSize: 16, color: colors.goldLight, textAlign: 'center', paddingHorizontal: 32 },
});
