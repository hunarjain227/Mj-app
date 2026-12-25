import { useState } from 'react';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { Image } from 'expo-image';

interface Props { uri: string; width: number; height: number; onZoomChange: (zoomed: boolean) => void }

const MAX = 4;

/** Pinch to zoom, drag when zoomed, double-tap to toggle. Gesture callbacks run on the JS thread for compatibility. */
export default function ZoomableImage({ uri, width, height, onZoomChange }: Props) {
  const scale = useSharedValue(1);
  const saved = useSharedValue(1);
  const tx = useSharedValue(0);
  const ty = useSharedValue(0);
  const sx = useSharedValue(0);
  const sy = useSharedValue(0);
  const [, force] = useState(0);

  const reset = () => {
    scale.value = withTiming(1);
    saved.value = 1;
    tx.value = withTiming(0);
    ty.value = withTiming(0);
    sx.value = 0;
    sy.value = 0;
    onZoomChange(false);
    force((n) => n + 1);
  };

  const limit = (v: number, axis: number) => {
    const max = (axis * (scale.value - 1)) / 2;
    return Math.max(-max, Math.min(max, v));
  };

  const pinch = Gesture.Pinch()
    .runOnJS(true)
    .onUpdate((e) => {
      scale.value = Math.min(MAX, Math.max(0.8, saved.value * e.scale));
    })
    .onEnd(() => {
      if (scale.value <= 1.02) return reset();
      saved.value = scale.value;
      onZoomChange(true);
    });

  const pan = Gesture.Pan()
    .runOnJS(true)
    .minPointers(1)
    .onUpdate((e) => {
      if (scale.value <= 1.02) return;
      tx.value = limit(sx.value + e.translationX, width);
      ty.value = limit(sy.value + e.translationY, height);
    })
    .onEnd(() => {
      sx.value = tx.value;
      sy.value = ty.value;
    });

  const doubleTap = Gesture.Tap()
    .runOnJS(true)
    .numberOfTaps(2)
    .onEnd(() => {
      if (scale.value > 1.02) return reset();
      scale.value = withTiming(2.5);
      saved.value = 2.5;
      onZoomChange(true);
    });

  const gesture = Gesture.Exclusive(doubleTap, Gesture.Simultaneous(pinch, pan));
  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: tx.value }, { translateY: ty.value }, { scale: scale.value }],
  }));

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View style={[{ width, height, alignItems: 'center', justifyContent: 'center' }, style]}>
        <Image source={{ uri }} style={{ width, height }} contentFit="contain" transition={200} />
      </Animated.View>
    </GestureDetector>
  );
}
