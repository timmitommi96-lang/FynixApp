import { useState } from 'react';
import { View, Text, Pressable, StyleSheet, TextInput, Image, Dimensions } from 'react-native';
import { useApp } from './AppContext';
import { MASCOT } from './assets';
import { Mail, ArrowRight, UserX, ChevronLeft, Check } from 'lucide-react-native';
import { THEME } from './theme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function LoginScreen() {
  const { login, loginAsGuest } = useApp();
  const [mode, setMode] = useState<'choose' | 'email'>('choose');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const insets = useSafeAreaInsets();

  const handleLogin = () => {
    if (!email.trim() || !name.trim()) {
      setError('Bitte füll alles aus 😤');
      return;
    }
    if (!email.includes('@')) {
      setError('Das sieht nicht nach einer E-Mail aus 🤔');
      return;
    }
    login(email.trim(), name.trim());
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top + 40 }]}>
      {/* Ambient background glow */}
      <View style={styles.ambientGlow} />

      {/* Logo Section */}
      <View style={styles.logoSection}>
        <Text style={styles.logo}>FYNIX</Text>
        <Text style={styles.subtitle}>Learn Different</Text>
      </View>

      {/* Mascot Section */}
      <View style={styles.mascotContainer}>
        <View style={styles.mascotGlow} />
        <Image source={{ uri: MASCOT.happy }} style={styles.mascot} />
      </View>

      {mode === 'choose' ? (
        <View style={styles.content}>
          <Text style={styles.title}>Hey! 👋</Text>
          <Text style={styles.desc}>Wie willst du starten?</Text>

          <View style={styles.buttonStack}>
            <Pressable
              onPress={() => setMode('email')}
              style={({ pressed }) => [styles.loginBtn, pressed && styles.btnPressed]}
            >
              <View style={[styles.iconCircle, { backgroundColor: 'rgba(139, 92, 246, 0.15)' }]}>
                <Mail size={22} color={THEME.colors.primary} />
              </View>
              <View style={styles.btnTextContainer}>
                <Text style={styles.btnTitle}>Mit E-Mail</Text>
                <Text style={styles.btnSub}>Fortschritt wird gespeichert</Text>
              </View>
              <ArrowRight size={18} color={THEME.colors.mutedForeground} />
            </Pressable>

            <Pressable
              onPress={loginAsGuest}
              style={({ pressed }) => [styles.loginBtn, pressed && styles.btnPressed]}
            >
              <View style={[styles.iconCircle, { backgroundColor: 'rgba(155, 142, 196, 0.1)' }]}>
                <UserX size={22} color={THEME.colors.mutedForeground} />
              </View>
              <View style={styles.btnTextContainer}>
                <Text style={styles.btnTitle}>Ohne Account</Text>
                <Text style={styles.btnSub}>Direkt loslegen</Text>
              </View>
              <ArrowRight size={18} color={THEME.colors.mutedForeground} />
            </Pressable>
          </View>

          <Text style={styles.footerText}>
            Kein Spam. Keine Datenkrake. Versprochen.
          </Text>
        </View>
      ) : (
        <View style={styles.content}>
          <Pressable onPress={() => setMode('choose')} style={styles.backButton}>
            <ChevronLeft size={20} color={THEME.colors.mutedForeground} />
            <Text style={styles.backButtonText}>Zurück</Text>
          </Pressable>

          <Text style={styles.title}>Account erstellen</Text>

          {error ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <View style={styles.form}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Dein Name</Text>
              <TextInput
                value={name}
                onChangeText={(t) => { setName(t); setError(''); }}
                placeholder="z.B. Max"
                placeholderTextColor={THEME.colors.mutedForeground}
                style={styles.input}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>E-Mail</Text>
              <TextInput
                value={email}
                onChangeText={(t) => { setEmail(t); setError(''); }}
                placeholder="deine@email.de"
                placeholderTextColor={THEME.colors.mutedForeground}
                keyboardType="email-address"
                autoCapitalize="none"
                style={styles.input}
              />
            </View>
          </View>

          <Pressable
            onPress={handleLogin}
            style={({ pressed }) => [styles.submitBtn, pressed && styles.btnPressed]}
          >
            <Text style={styles.submitBtnText}>Magie entfachen</Text>
            <ArrowRight size={20} color="white" />
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.colors.background,
    paddingHorizontal: 24,
  },
  ambientGlow: {
    position: 'absolute',
    top: -100,
    left: SCREEN_WIDTH / 2 - 200,
    width: 400,
    height: 400,
    borderRadius: 200,
    backgroundColor: 'rgba(139, 92, 246, 0.05)',
  },
  logoSection: {
    alignItems: 'center',
    marginBottom: 20,
  },
  logo: {
    fontSize: 40,
    fontWeight: 'bold',
    color: THEME.colors.foreground,
    fontFamily: THEME.fonts.display,
    letterSpacing: 2,
  },
  subtitle: {
    fontSize: 14,
    color: THEME.colors.mutedForeground,
    fontFamily: THEME.fonts.sans,
    letterSpacing: 4,
    textTransform: 'uppercase',
    marginTop: -4,
  },
  mascotContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 40,
  },
  mascotGlow: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(139, 92, 246, 0.1)',
  },
  mascot: {
    width: 160,
    height: 160,
    resizeMode: 'contain',
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: THEME.colors.foreground,
    fontFamily: THEME.fonts.display,
    marginBottom: 8,
  },
  desc: {
    fontSize: 16,
    color: THEME.colors.mutedForeground,
    fontFamily: THEME.fonts.sans,
    marginBottom: 32,
  },
  buttonStack: {
    gap: 16,
  },
  loginBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.colors.card,
    borderRadius: THEME.radius.xxl,
    padding: 16,
    borderWidth: 1,
    borderColor: THEME.colors.cardBorder,
    ...THEME.glow,
  },
  btnPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  btnTextContainer: {
    flex: 1,
  },
  btnTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: THEME.colors.foreground,
    fontFamily: THEME.fonts.display,
  },
  btnSub: {
    fontSize: 12,
    color: THEME.colors.mutedForeground,
    fontFamily: THEME.fonts.sans,
    marginTop: 2,
  },
  footerText: {
    textAlign: 'center',
    fontSize: 13,
    color: THEME.colors.mutedForeground,
    marginTop: 40,
    fontStyle: 'italic',
    opacity: 0.7,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  backButtonText: {
    color: THEME.colors.mutedForeground,
    fontSize: 16,
    marginLeft: 4,
  },
  errorBox: {
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderRadius: THEME.radius.md,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.2)',
    marginBottom: 20,
  },
  errorText: {
    color: '#ef4444',
    fontSize: 14,
    textAlign: 'center',
  },
  form: {
    gap: 20,
  },
  inputGroup: {
    gap: 8,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: 'bold',
    color: THEME.colors.mutedForeground,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    marginLeft: 4,
    fontFamily: THEME.fonts.display,
  },
  input: {
    backgroundColor: THEME.colors.card,
    borderRadius: THEME.radius.xl,
    padding: 16,
    color: THEME.colors.foreground,
    fontSize: 16,
    borderWidth: 1,
    borderColor: THEME.colors.cardBorder,
  },
  submitBtn: {
    marginTop: 40,
    height: 60,
    backgroundColor: THEME.colors.primary,
    borderRadius: 30,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    ...THEME.glow,
  },
  submitBtnText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
    fontFamily: THEME.fonts.display,
  },
});
