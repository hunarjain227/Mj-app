import { View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { colors } from '@/constants/theme';

export default function ArrowCircle({ size = 30, color = colors.goldLight }: { size?: number; color?: string }) {
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, borderWidth: 1, borderColor: color, alignItems: 'center', justifyContent: 'center' }}>
      <Feather name="arrow-up-right" size={Math.round(size * 0.5)} color={color} />
    </View>
  );
}
