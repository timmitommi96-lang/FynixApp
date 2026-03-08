import { useState } from 'react';
import { View, Text, Pressable, TextInput, StyleSheet, ScrollView, ActivityIndicator, Image } from 'react-native';
import { useApp } from './AppContext';
import { ArrowLeft, FileDown, Scroll, Sparkles, ChevronRight } from 'lucide-react-native';
import Toast from 'react-native-toast-message';
import { ollamaChat, OLLAMA_TEXT_MODEL } from './services/ollama';
import { THEME } from './theme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function LernzettelScreen() {
  const { setScreen } = useApp();
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [content, setContent] = useState<string | null>(null);
  const [title, setTitle] = useState('Magischer Lernzettel');
  const insets = useSafeAreaInsets();

  const generate = async () => {
    const text = input.trim();
    if (!text || text.length < 3) {
      Toast.show({ type: 'error', text1: 'Gib ein Thema oder Text ein' });
      return;
    }
    setLoading(true);
    setContent(null);
    try {
      const prompt = text.length < 100
        ? `Erstelle einen kurzen Lernzettel (Stichpunkte, übersichtlich) zum Thema: "${text}". Format: Überschrift, dann Stichpunkte mit Aufzählungszeichen. Maximal 1 Seite, auf Deutsch.`
        : `Fasse den folgenden Text als Lernzettel zusammen: Stichpunkte, übersichtlich. Überschrift oben, dann Aufzählung. Maximal 1 Seite, auf Deutsch.\n\n${text.slice(0, 3000)}`;
      const raw = await ollamaChat({ prompt, model: OLLAMA_TEXT_MODEL });
      const lines = raw.trim().split(/\n/).filter(Boolean);
      const firstLine = lines[0] || text.slice(0, 30);
      setTitle(firstLine.length > 50 ? 'Lernzettel' : firstLine.replace(/^#+\s*/, ''));
      setContent(raw.trim());
    } catch {
      const fallback = `Lernzettel: ${text.slice(0, 50)}\n\n• ${text.slice(0, 500).split(/\s+/).slice(0, 80).join(' ')}\n• Weitere Punkte ergänzen.`;
      setTitle('Lernzettel');
      setContent(fallback);
      Toast.show({ type: 'info', text1: 'Offline-Vorschau. Für bessere Zettel Ollama starten.' });
    }
    setLoading(false);
  };

  const downloadPdf = () => {
    if (!content) return;
    Toast.show({ type: 'info', text1: 'Schriftrolle wird versiegelt...', text2: 'In der App-Version wird der Zettel gespeichert.' });
    Toast.show({ type: 'success', text1: 'Zettel bereit! 📜' });
  };

  return (
    <View style={styles.container}>
      <View style={styles.ambientGlow} />

      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <Pressable onPress={() => setScreen('home')} style={styles.backButton}>
          <ArrowLeft size={18} color={THEME.colors.foreground} />
        </Pressable>
        <Text style={styles.headerTitle}>Schriftrollen-Schmiede</Text>
        <View style={styles.iconBox}>
          <Scroll size={16} color={THEME.colors.primary} />
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.inputCard}>
          <Text style={styles.inputLabel}>Der Wissensquell (Thema oder Text)</Text>
          <View style={styles.textAreaBox}>
            <TextInput
              value={input}
              onChangeText={setInput}
              placeholder="Welches Wissen soll gebündelt werden?"
              placeholderTextColor={THEME.colors.mutedForeground}
              multiline
              style={styles.textArea}
            />
          </View>
        </View>

        <Pressable
          onPress={generate}
          disabled={loading || !input.trim()}
          style={({ pressed }) => [
            styles.forgeBtn,
            (loading || !input.trim()) && styles.disabled,
            pressed && { transform: [{ scale: 0.98 }] }
          ]}
        >
          {loading ? (
            <ActivityIndicator color="white" size="small" />
          ) : (
            <>
              <Sparkles size={18} color="white" />
              <Text style={styles.forgeBtnText}>Wissen schmieden</Text>
            </>
          )}
        </Pressable>

        {content && (
          <View style={styles.previewCard}>
            <View style={styles.previewHeader}>
              <Scroll size={18} color={THEME.colors.primary} />
              <Text style={styles.previewTitle} numberOfLines={1}>{title}</Text>
            </View>

            <View style={styles.previewBody}>
              <ScrollView style={styles.contentScroll} nestedScrollEnabled>
                <Text style={styles.contentText}>{content}</Text>
              </ScrollView>
            </View>

            <Pressable
              onPress={downloadPdf}
              style={styles.downloadBtn}
            >
              <FileDown size={18} color="white" />
              <Text style={styles.downloadBtnText}>Als PDF versiegeln</Text>
            </Pressable>
          </View>
        )}

        {!content && !loading && (
          <View style={styles.tipContainer}>
            <Sparkles size={16} color={THEME.colors.mutedForeground} />
            <Text style={styles.tipText}>Tipp: Du kannst auch ganze Buchseiten reinkopieren für eine Zusammenfassung.</Text>
          </View>
        )}
      </ScrollView>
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
    top: -100,
    right: -100,
    width: 350,
    height: 350,
    borderRadius: 175,
    backgroundColor: 'rgba(139, 92, 246, 0.04)',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: THEME.colors.card,
    borderWidth: 1,
    borderColor: THEME.colors.cardBorder,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: THEME.colors.foreground,
    fontFamily: THEME.fonts.display,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: THEME.colors.card,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: THEME.colors.cardBorder,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 100,
  },
  inputCard: {
    backgroundColor: THEME.colors.card,
    borderRadius: THEME.radius.xl,
    padding: 24,
    borderWidth: 1,
    borderColor: THEME.colors.cardBorder,
    marginBottom: 24,
    ...THEME.glow,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: 'bold',
    color: THEME.colors.mutedForeground,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 16,
    fontFamily: THEME.fonts.display,
  },
  textAreaBox: {
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderRadius: THEME.radius.lg,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  textArea: {
    padding: 16,
    color: THEME.colors.foreground,
    fontSize: 15,
    height: 180,
    textAlignVertical: 'top',
  },
  forgeBtn: {
    height: 60,
    borderRadius: 18,
    backgroundColor: THEME.colors.primary,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    marginBottom: 32,
    ...THEME.glow,
  },
  forgeBtnText: {
    color: 'white',
    fontSize: 17,
    fontWeight: 'bold',
    fontFamily: THEME.fonts.display,
  },
  disabled: {
    opacity: 0.5,
  },
  previewCard: {
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderRadius: THEME.radius.xxl,
    padding: 24,
    borderWidth: 1,
    borderColor: THEME.colors.cardBorder,
    marginBottom: 40,
  },
  previewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
  },
  previewTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: THEME.colors.foreground,
    flex: 1,
    fontFamily: THEME.fonts.display,
  },
  previewBody: {
    backgroundColor: 'rgba(0,0,0,0.25)',
    borderRadius: THEME.radius.lg,
    padding: 20,
    maxHeight: 400,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  contentScroll: {
    flex: 0,
  },
  contentText: {
    color: THEME.colors.foreground,
    fontSize: 14,
    lineHeight: 22,
    opacity: 0.9,
  },
  downloadBtn: {
    marginTop: 24,
    height: 52,
    borderRadius: 14,
    backgroundColor: 'rgba(139, 92, 246, 0.15)',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: THEME.colors.primary,
  },
  downloadBtnText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 15,
    fontFamily: THEME.fonts.display,
  },
  tipContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    opacity: 0.5,
  },
  tipText: {
    color: THEME.colors.mutedForeground,
    fontSize: 12,
    lineHeight: 18,
    flex: 1,
  },
});
