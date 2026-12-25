import { ReactNode } from 'react';
import { ImageBackground, Image, KeyboardAvoidingView, Platform, ScrollView, View, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Eyebrow from './Eyebrow';
import Heading from './Heading';
import { colors } from '@/constants/theme';

interface Props { eyebrow: string; lead: string; accent: string; children: ReactNode }

/** Dark photographic header with a cream form panel, used by login, register and OTP. */
export default function AuthShell({ eyebrow, lead, accent, children }: Props) {
  return (
    <View style={styles.root}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1 }} bounces={false}>
          <ImageBackground source={require('../../../assets/images/hero.jpg')} style={styles.hero} imageStyle={styles.heroImg} resizeMode="cover">
            <LinearGradient colors={['rgba(34,20,15,0.35)', 'rgba(34,20,15,0.92)']} style={StyleSheet.absoluteFill} />
            <SafeAreaView edges={['top']} style={styles.heroInner}>
              <View style={styles.logoDisc}>
                <Image source={require('../../../assets/images/logo.png')} style={styles.logo} resizeMode="contain" accessibilityLabel="Mansi Jewellers" />
              </View>
              <View style={{ gap: 12 }}>
                <Eyebrow label={eyebrow} onDark />
                <Heading lead={lead} accent={accent} size={34} onDark />
              </View>
            </SafeAreaView>
          </ImageBackground>
          <View style={styles.panel}>{children}</View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.cream },
  hero: { height: 300, backgroundColor: colors.ink },
  heroImg: { opacity: 0.8, top: -30 },
  heroInner: { flex: 1, justifyContent: 'space-between', paddingHorizontal: 24, paddingBottom: 24, paddingTop: 8 },
  logoDisc: { width: 48, height: 48, borderRadius: 24, backgroundColor: colors.cream, alignItems: 'center', justifyContent: 'center' },
  logo: { width: 36, height: 36 },
  panel: { flex: 1, backgroundColor: colors.cream, padding: 24, paddingTop: 28 },
});
