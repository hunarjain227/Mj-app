import { ReactNode, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing, interpolate, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withTiming,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';

/** Round container with a soft gold-white light sweep passing over its children. */
export default function ShimmerView({ size, children }: { size: number; children: ReactNode }) {
  const x = useSharedValue(0);

  useEffect(() => {
    x.value = withRepeat(
      withDelay(1200, withTiming(1, { duration: 1500, easing: Easing.inOut(Easing.quad) })),
      -1,
      false,
    );
  }, [x]);

  const band = useAnimatedStyle(() => ({
    transform: [{ translateX: interpolate(x.value, [0, 1], [-size, size]) }, { rotate: '20deg' }],
  }));

  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>
      {children}
      <Animated.View pointerEvents="none" style={[styles.band, { width: size * 0.45, height: size * 1.6 }, band]}>
        <LinearGradient
          colors={['rgba(255,255,255,0)', 'rgba(255,240,200,0.65)', 'rgba(255,255,255,0)']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({ band: { position: 'absolute' } });
