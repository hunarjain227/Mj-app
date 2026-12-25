import { useState } from 'react';
import { FlatList, Modal, Pressable, StatusBar, Text, View, StyleSheet, useWindowDimensions } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import ZoomableImage from './ZoomableImage';
import { colors, fonts } from '@/constants/theme';
import { cldImage } from '@/utils/cloudinary';
import type { ProductImage } from '@/types';

interface Props { visible: boolean; images: ProductImage[]; startIndex: number; onClose: () => void }

export default function FullScreenViewer({ visible, images, startIndex, onClose }: Props) {
  const { width, height } = useWindowDimensions();
  const { t } = useTranslation();
  const [zoomed, setZoomed] = useState(false);
  const [index, setIndex] = useState(startIndex);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent onShow={() => setIndex(startIndex)}>
      <GestureHandlerRootView style={styles.root}>
        <StatusBar hidden />
        <FlatList
          horizontal
          pagingEnabled
          scrollEnabled={!zoomed}
          data={images}
          keyExtractor={(i) => i.publicId}
          initialScrollIndex={Math.min(startIndex, Math.max(images.length - 1, 0))}
          getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={(e) => { setIndex(Math.round(e.nativeEvent.contentOffset.x / width)); setZoomed(false); }}
          renderItem={({ item }) => (
            <ZoomableImage uri={cldImage(item.publicId, { w: 1600 })} width={width} height={height} onZoomChange={setZoomed} />
          )}
        />
        <Pressable style={styles.close} onPress={onClose} accessibilityRole="button" accessibilityLabel={t('close')} hitSlop={12}>
          <Ionicons name="close" size={26} color={colors.cream} />
        </Pressable>
        {images.length > 1 ? <Text style={styles.counter}>{index + 1} / {images.length}</Text> : null}
      </GestureHandlerRootView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#000' },
  close: { position: 'absolute', top: 44, right: 20, width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(74,48,37,0.8)', alignItems: 'center', justifyContent: 'center' },
  counter: { position: 'absolute', bottom: 40, alignSelf: 'center', fontFamily: fonts.bodyMedium, fontSize: 13, color: colors.cream },
});
