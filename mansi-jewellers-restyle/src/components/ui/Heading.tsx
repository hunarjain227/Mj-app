import { Text, TextStyle } from 'react-native';
import { colors, fonts } from '@/constants/theme';

interface Props { lead: string; accent?: string; size?: number; onDark?: boolean; align?: TextStyle['textAlign'] }

/** Two-line heading: plain serif first line, gold italic second line. */
export default function Heading({ lead, accent, size = 32, onDark, align }: Props) {
  return (
    <Text accessibilityRole="header" style={{ fontSize: size, lineHeight: Math.round(size * 1.14), textAlign: align }}>
      <Text style={{ fontFamily: fonts.display, color: onDark ? colors.cream : colors.chocolate }}>{lead}</Text>
      {accent ? (
        <>
          {'\n'}
          <Text style={{ fontFamily: fonts.displayItalic, color: onDark ? colors.gold : colors.goldText }}>{accent}</Text>
        </>
      ) : null}
    </Text>
  );
}
