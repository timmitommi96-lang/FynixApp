import { useEffect } from 'react';
import { View, Text, StyleSheet, Image, Pressable, Dimensions } from 'react-native';
import { useApp } from './AppContext';
import { MASCOT } from './assets';
import { THEME } from './theme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Sparkles, ChevronRight } from 'lucide-react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function SplashScreen() {
  const { setScreen } = useApp();
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.container}>
      <View style={styles.ambientGlow} />

      <View style={[styles.content, { paddingTop: insets.top + 60, paddingBottom: insets.bottom + 40 }]}>
        <View style={styles.logoArea}>
          <View style={styles.mascotGlow}>
            <Image source={{ uri: MASCOT.happy }} style={styles.mascot} />
          </View>
          <Text style={styles.title}>FYNIX</Text>
          <View style={styles.taglineBox}>
            <Sparkles size={14} color={THEME.colors.primary} />
            <Text style={styles.subtitle}>Wissen ist Macht</Text>
            <Sparkles size={14} color={THEME.colors.primary} />
          </View>
        </View>

        <View style={styles.footer}>
          <View style={styles.introBox}>
            <Text style={styles.introTitle}>Bereit für den Aufstieg?</Text>
            <Text style={styles.introText}>
              Tritt ein in die Welt des Wissens und schmiede deine Zukunft mit deinem uralten Begleiter.
            </Text>
          </View>

          <Pressable
            onPress={() => setScreen('login')}
            style={({ pressed }) => [
              styles.button,
              pressed && { transform: [{ scale: 0.98 }], opacity: 0.9 }
            ]}
          >
            <Text style={styles.buttonText}>Pforte öffnen</Text>
            <ChevronRight size={20} color="white" />
          </Pressable>

          <Text style={styles.version}>Version 1.0 — Quest der Weisen</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.colors.background,
  },
  ambientGlow: {
    position: 'absolute',
    top: '30%',
    left: '10%',
    width: SCREEN_WIDTH * 0.8,
    height: SCREEN_WIDTH * 0.8,
    borderRadius: SCREEN_WIDTH * 0.4,
    backgroundColor: 'rgba(139, 92, 246, 0.06)',
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 32,
  },
  logoArea: {
    alignItems: 'center',
    marginTop: 40,
  },
  mascotGlow: {
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(139, 92, 246, 0.05)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(139, 92, 246, 0.1)',
    marginBottom: 32,
    ...THEME.glow,
  },
  mascot: {
    width: 160,
    height: 160,
    resizeMode: 'contain',
  },
  title: {
    fontSize: 56,
    fontWeight: 'bold',
    color: THEME.colors.foreground,
    fontFamily: THEME.fonts.display,
    letterSpacing: 6,
  },
  taglineBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 12,
    opacity: 0.7,
  },
  subtitle: {
    fontSize: 16,
    color: THEME.colors.mutedForeground,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  footer: {
    gap: 40,
  },
  introBox: {
    alignItems: 'center',
    gap: 12,
  },
  introTitle: {
    color: THEME.colors.foreground,
    fontSize: 22,
    fontWeight: 'bold',
    fontFamily: THEME.fonts.display,
  },
  introText: {
    color: THEME.colors.mutedForeground,
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 10,
  },
  button: {
    height: 64,
    backgroundColor: THEME.colors.primary,
    borderRadius: 32,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    ...THEME.glow,
  },
  buttonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
    fontFamily: THEME.fonts.display,
    letterSpacing: 1,
  },
  version: {
    textAlign: 'center',
    color: 'rgba(255,255,255,0.15)',
    fontSize: 11,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
});
