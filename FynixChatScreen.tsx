import { useState, useRef, useEffect } from 'react';
import { View, Text, Pressable, StyleSheet, ScrollView, TextInput, Image, KeyboardAvoidingView, Platform, Dimensions } from 'react-native';
import { useApp } from './AppContext';
import { ArrowLeft, Send, Mic, Sparkles, ChevronLeft } from 'lucide-react-native';
import Toast from 'react-native-toast-message';
import { chatWithAI } from './services/ai';
import { MASCOT } from './assets';
import { THEME } from './theme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const FYNIX_SYSTEM = `Du bist FYNIX (847 Jahre alt), ein uralter, mystischer Drache aus dem Reich der Schatten und Sterne. Du bist weise, aber fest davon überzeugt, dass du noch extrem "fresh" und "tuff" bist. Dein Vibe ist "Ancient Overlord meets Gen-Z Alpha".
Tonfall: Locker, sarkastisch-light, absolute Jugendsprache (no cap, fr, echt wild, tuff, slay, bruh). Du nutzt modernste Emojis (💀, ⚡, 🔥, 🐉, 🧢, 🌌).
Sprache: Deutsch mit extremem Slang. Behandle den Nutzer wie einen fähigen Lehrling, aber erinnere ihn ab und zu daran, wie unbedeutend seine Probleme im Vergleich zur Ewigkeit sind, hilf aber immer kompetent weiter.
Deine Antworten sind kurz, prägnant und "premium".`;

type Message = { role: 'user' | 'assistant'; content: string };

export default function FynixChatScreen() {
  const { setScreen, preferences } = useApp();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const insets = useSafeAreaInsets();
  const scrollViewRef = useRef<ScrollView>(null);

  const scrollToBottom = () => {
    setTimeout(() => scrollViewRef.current?.scrollToEnd({ animated: true }), 100);
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;
    setInput('');
    const userMsg: Message = { role: 'user', content: trimmed };
    setMessages(m => [...m, userMsg]);
    setLoading(true);
    try {
      const chatMessages = [
        { role: 'system' as const, content: FYNIX_SYSTEM },
        ...messages.map(m => ({ role: m.role as any, content: m.content })),
        { role: 'user' as const, content: trimmed },
      ];
      const reply = await chatWithAI(preferences.aiUrl, chatMessages, trimmed);

      if (reply.success) {
        setMessages(m => [...m, { role: 'assistant', content: reply.text }]);
      } else {
        throw new Error(reply.error);
      }
    } catch (err: any) {
      setMessages(m => [...m, {
        role: 'assistant',
        content: err?.message || 'Meine Verbindung zur Astralebene ist gestört... 🌌 Vielleicht später, Bruh. 🐉',
      }]);
      Toast.show({ type: 'error', text1: 'Vision unterbrochen' });
    }
    setLoading(false);
  };

  return (
    <View style={styles.container}>
      <View style={styles.ambientGlow} />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.content}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
          <Pressable onPress={() => setScreen('home')} style={styles.backBtn}>
            <ChevronLeft size={24} color={THEME.colors.foreground} />
          </Pressable>
          <View style={styles.headerInfo}>
            <View style={styles.avatarGlow}>
              <Image source={{ uri: MASCOT.smug }} style={styles.avatarMini} />
            </View>
            <View>
              <Text style={styles.headerTitle}>FYNIX</Text>
              <View style={styles.onlineBadge}>
                <View style={styles.dot} />
                <Text style={styles.onlineText}>Astral-Präsenz</Text>
              </View>
            </View>
          </View>
          <Pressable
            onPress={() => setScreen('voice-call')}
            style={styles.callBtn}
          >
            <Mic size={16} color="white" />
            <Text style={styles.callBtnText}>Hörsaal</Text>
          </Pressable>
        </View>

        <ScrollView
          ref={scrollViewRef}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {messages.length === 0 && (
            <View style={styles.emptyState}>
              <View style={styles.crystalContainer}>
                <Sparkles size={40} color={THEME.colors.primary} />
              </View>
              <Text style={styles.emptyTitle}>Beschwöre dein Wissen</Text>
              <Text style={styles.emptyText}>FYNIX wartet darauf, deine weltlichen Fragen mit kosmisches Slang zu beantworten, No Cap. 🐉</Text>
            </View>
          )}

          {messages.map((msg, i) => (
            <View
              key={i}
              style={[
                styles.messageRow,
                msg.role === 'user' ? styles.rowUser : styles.rowAssistant
              ]}
            >
              <View style={[
                styles.bubble,
                msg.role === 'user' ? styles.bubbleUser : styles.bubbleAssistant
              ]}>
                <Text style={[
                  styles.msgText,
                  msg.role === 'user' ? styles.textUser : styles.textAssistant
                ]}>
                  {msg.content}
                </Text>
              </View>
            </View>
          ))}

          {loading && (
            <View style={[styles.messageRow, styles.rowAssistant]}>
              <View style={[styles.bubble, styles.bubbleAssistant, styles.bubbleLoading]}>
                <View style={styles.loadingDots}>
                  <View style={styles.dotPulse} />
                  <View style={[styles.dotPulse, { opacity: 0.6 }]} />
                  <View style={[styles.dotPulse, { opacity: 0.3 }]} />
                </View>
              </View>
            </View>
          )}
        </ScrollView>

        <View style={[styles.inputArea, { paddingBottom: insets.bottom + 12 }]}>
          <View style={styles.inputContainer}>
            <TextInput
              value={input}
              onChangeText={setInput}
              placeholder="Sende eine Vision..."
              placeholderTextColor={THEME.colors.mutedForeground}
              style={styles.input}
              multiline
              maxHeight={120}
            />
            <Pressable
              onPress={() => sendMessage(input)}
              disabled={loading || !input.trim()}
              style={[styles.sendBtn, (!input.trim() || loading) && styles.sendBtnDisabled]}
            >
              <Send size={18} color="white" />
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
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
    top: -50,
    right: -50,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: 'rgba(139, 92, 246, 0.05)',
  },
  content: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: THEME.colors.card,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  headerInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatarGlow: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(139, 92, 246, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(139, 92, 246, 0.2)',
  },
  avatarMini: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: THEME.colors.foreground,
    fontFamily: THEME.fonts.display,
  },
  onlineBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#22c55e',
  },
  onlineText: {
    fontSize: 11,
    color: THEME.colors.mutedForeground,
    fontWeight: '600',
  },
  callBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: THEME.colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    ...THEME.glow,
  },
  callBtnText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
    fontFamily: THEME.fonts.display,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  emptyState: {
    alignItems: 'center',
    marginTop: 60,
    paddingHorizontal: 40,
  },
  crystalContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(139, 92, 246, 0.05)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    borderWidth: 1,
    borderColor: 'rgba(139, 92, 246, 0.2)',
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: THEME.colors.foreground,
    fontFamily: THEME.fonts.display,
    marginBottom: 12,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: THEME.colors.mutedForeground,
    textAlign: 'center',
    lineHeight: 22,
  },
  messageRow: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  rowUser: {
    justifyContent: 'flex-end',
  },
  rowAssistant: {
    justifyContent: 'flex-start',
  },
  bubble: {
    maxWidth: '85%',
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 24,
  },
  bubbleUser: {
    backgroundColor: THEME.colors.primary,
    borderBottomRightRadius: 4,
    ...THEME.glow,
  },
  bubbleAssistant: {
    backgroundColor: THEME.colors.card,
    borderWidth: 1,
    borderColor: THEME.colors.cardBorder,
    borderBottomLeftRadius: 4,
  },
  bubbleLoading: {
    paddingVertical: 14,
  },
  msgText: {
    fontSize: 16,
    lineHeight: 24,
  },
  textUser: {
    color: 'white',
    fontWeight: '500',
  },
  textAssistant: {
    color: THEME.colors.foreground,
  },
  loadingDots: {
    flexDirection: 'row',
    gap: 4,
  },
  dotPulse: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: THEME.colors.primary,
  },
  inputArea: {
    padding: 20,
    backgroundColor: THEME.colors.background,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: THEME.colors.card,
    borderRadius: 28,
    padding: 6,
    borderWidth: 1,
    borderColor: THEME.colors.cardBorder,
    ...THEME.glow,
  },
  input: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    color: THEME.colors.foreground,
    fontSize: 15,
    maxHeight: 120,
  },
  sendBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: THEME.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendBtnDisabled: {
    opacity: 0.5,
  },
});
