import { useState } from 'react';
import { View, Text, ScrollView, Pressable, TextInput, StyleSheet, Image, ActivityIndicator, Dimensions } from 'react-native';
import { useApp } from './AppContext';
import { generateQuizFeedback } from './services/ai';
import { MASCOT } from './assets';
import { ArrowLeft, BookOpen, Camera, Check, X, Zap, ChevronRight, HelpCircle, Sparkles } from 'lucide-react-native';
import Toast from 'react-native-toast-message';
import { ollamaChat, OLLAMA_TEXT_MODEL } from './services/ollama';
import { THEME } from './theme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface QuizItem {
  question: string;
  answer: string;
  options: string[];
}

export default function QuizFromMaterialScreen() {
  const { setScreen, addXP, user } = useApp();
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [quiz, setQuiz] = useState<QuizItem[] | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [feedbackAI, setFeedbackAI] = useState<string>('');
  const insets = useSafeAreaInsets();

  const generateQuiz = async () => {
    const text = input.trim();
    if (!text || text.length < 10) {
      Toast.show({ type: 'error', text1: 'Gib mehr Lehrstoff ein (min. 10 Zeichen)' });
      return;
    }
    setLoading(true);
    try {
      const prompt = `Erstelle ein Quiz mit 3 Multiple-Choice-Fragen (je 4 Optionen) aus folgendem Lehrstoff: "${text}". Gib NUR JSON zurück: { "questions": [ { "question": "...", "answer": "...", "options": ["...", "...", "...", "..."] } ] }. Antworte auf Deutsch.`;
      const raw = await ollamaChat({ prompt, model: OLLAMA_TEXT_MODEL });

      const start = raw.indexOf('{');
      const end = raw.lastIndexOf('}');
      if (start !== -1 && end !== -1) {
        const data = JSON.parse(raw.slice(start, end + 1));
        if (data.questions) {
          setQuiz(data.questions);
          setCurrentIdx(0);
          setScore(0);
          setSelectedIdx(null);
        }
      }
    } catch {
      Toast.show({ type: 'info', text1: 'Konnte kein Quiz generieren. Bitte versuch es später erneut.' });
    }
    setLoading(false);
  };

  const handleAnswer = async (idx: number) => {
    if (selectedIdx !== null) return;
    setSelectedIdx(idx);
    const item = quiz![currentIdx];
    const correct = item.options[idx] === item.answer;

    if (correct) {
      setScore(s => s + 1);
      addXP(15);
    }

    const feedback = await generateQuizFeedback(
      item.question,
      item.options[idx],
      item.answer,
      correct,
      user?.roastLevel || 3,
      'de'
    );
    setFeedbackAI(feedback);
  };

  const nextQuestion = () => {
    if (currentIdx < quiz!.length - 1) {
      setCurrentIdx(i => i + 1);
      setSelectedIdx(null);
      setFeedbackAI('');
    } else {
      setQuiz(null);
      Toast.show({ type: 'success', text1: `Prüfung beendet! Score: ${score + (quiz![currentIdx].options[selectedIdx!] === quiz![currentIdx].answer ? 1 : 0)}/${quiz!.length}` });
      setScreen('home');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.ambientGlow} />

      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <Pressable onPress={() => setScreen('home')} style={styles.backButton}>
          <ArrowLeft size={18} color={THEME.colors.foreground} />
        </Pressable>
        <Text style={styles.headerTitle}>Wissens-Prüfung</Text>
        <View style={styles.iconBox}>
          <Sparkles size={16} color={THEME.colors.primary} />
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {!quiz ? (
          <View style={styles.inputArea}>
            <View style={styles.inputCard}>
              <Text style={styles.inputLabel}>Materia (Dein Lehrstoff)</Text>
              <TextInput
                placeholder="Füge hier deinen Text oder deine Notizen ein, um daraus eine Prüfung zu schmieden..."
                placeholderTextColor={THEME.colors.mutedForeground}
                multiline
                value={input}
                onChangeText={setInput}
                style={styles.textArea}
              />
            </View>

            <Pressable
              onPress={generateQuiz}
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
                  <Zap size={18} color="white" />
                  <Text style={styles.forgeBtnText}>Prüfung beschwören</Text>
                </>
              )}
            </Pressable>

            <View style={styles.tipBox}>
              <Camera size={20} color={THEME.colors.primary} />
              <Text style={styles.tipText}>Tipp: Du kannst auch kopierte Texte aus Webseiten oder PDFs nutzen.</Text>
            </View>
          </View>
        ) : (
          <View style={styles.quizArea}>
            <View style={styles.quizProgress}>
              <View style={styles.progressHeader}>
                <Text style={styles.progressText}>Siegel {currentIdx + 1} von {quiz.length}</Text>
                <Text style={styles.progressText}>{Math.round(((currentIdx + 1) / quiz.length) * 100)}%</Text>
              </View>
              <View style={styles.progressBar}>
                <View style={[styles.progressFill, { width: `${((currentIdx + 1) / quiz.length) * 100}%` }]} />
              </View>
            </View>

            <View style={styles.questionCard}>
              <Text style={styles.questionText}>{quiz[currentIdx].question}</Text>
            </View>

            <View style={styles.optionsList}>
              {quiz[currentIdx].options.map((opt, i) => {
                const isSelected = selectedIdx === i;
                const isRight = opt === quiz[currentIdx].answer;
                const showFeedback = selectedIdx !== null;

                return (
                  <Pressable
                    key={i}
                    onPress={() => handleAnswer(i)}
                    style={[
                      styles.optionBtn,
                      showFeedback && isRight && styles.optionRight,
                      showFeedback && isSelected && !isRight && styles.optionWrong,
                      showFeedback && !isSelected && !isRight && { opacity: 0.5 }
                    ]}
                  >
                    <Text style={styles.optionText}>{opt}</Text>
                    {showFeedback && isRight && <Check size={18} color="#22c55e" />}
                    {showFeedback && isSelected && !isRight && <X size={18} color="#ef4444" />}
                  </Pressable>
                );
              })}
            </View>

            {selectedIdx !== null && (
              <View style={styles.feedbackArea}>
                {feedbackAI ? (
                  <View style={styles.feedbackCard}>
                    <Text style={styles.feedbackText}>"{feedbackAI}"</Text>
                  </View>
                ) : null}
                <Pressable onPress={nextQuestion} style={styles.nextBtn}>
                  <Text style={styles.nextBtnText}>
                    {currentIdx < quiz.length - 1 ? 'Nächste Herausforderung' : 'Prüfung abschließen'}
                  </Text>
                  <ChevronRight size={20} color="white" />
                </Pressable>
              </View>
            )}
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
    left: '10%',
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: 'rgba(139, 92, 246, 0.05)',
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
  inputArea: {
    gap: 20,
  },
  inputCard: {
    backgroundColor: THEME.colors.card,
    borderRadius: THEME.radius.xl,
    padding: 24,
    borderWidth: 1,
    borderColor: THEME.colors.cardBorder,
    ...THEME.glow,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: 'bold',
    color: THEME.colors.mutedForeground,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    marginBottom: 16,
    fontFamily: THEME.fonts.display,
  },
  textArea: {
    backgroundColor: 'rgba(0,0,0,0.25)',
    borderRadius: THEME.radius.lg,
    padding: 16,
    color: THEME.colors.foreground,
    fontSize: 15,
    height: 250,
    textAlignVertical: 'top',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  forgeBtn: {
    height: 60,
    borderRadius: 18,
    backgroundColor: THEME.colors.primary,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    ...THEME.glow,
  },
  forgeBtnText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
    fontFamily: THEME.fonts.display,
  },
  disabled: {
    opacity: 0.5,
  },
  tipBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 20,
    backgroundColor: 'rgba(139, 92, 246, 0.05)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(139, 92, 246, 0.15)',
  },
  tipText: {
    flex: 1,
    color: THEME.colors.mutedForeground,
    fontSize: 12,
    lineHeight: 18,
  },
  quizArea: {
    flex: 1,
  },
  quizProgress: {
    marginBottom: 32,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  progressText: {
    color: THEME.colors.mutedForeground,
    fontSize: 12,
    fontWeight: '600',
  },
  progressBar: {
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: THEME.colors.primary,
  },
  questionCard: {
    backgroundColor: THEME.colors.card,
    borderRadius: THEME.radius.xl,
    padding: 32,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: THEME.colors.cardBorder,
    marginBottom: 32,
    ...THEME.glow,
  },
  questionText: {
    color: THEME.colors.foreground,
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    fontFamily: THEME.fonts.display,
    lineHeight: 34,
  },
  optionsList: {
    gap: 12,
  },
  optionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: THEME.colors.card,
    borderRadius: THEME.radius.lg,
    padding: 20,
    borderWidth: 1,
    borderColor: THEME.colors.cardBorder,
  },
  optionText: {
    color: THEME.colors.foreground,
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
  },
  optionRight: {
    borderColor: '#22c55e',
    backgroundColor: 'rgba(34, 197, 94, 0.1)',
  },
  optionWrong: {
    borderColor: '#ef4444',
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
  },
  feedbackArea: {
    marginTop: 32,
    gap: 24,
  },
  feedbackCard: {
    backgroundColor: 'rgba(255,255,255,0.03)',
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  feedbackText: {
    color: THEME.colors.foreground,
    fontSize: 14,
    textAlign: 'center',
    fontStyle: 'italic',
    lineHeight: 20,
    opacity: 0.9,
  },
  nextBtn: {
    height: 60,
    backgroundColor: THEME.colors.primary,
    borderRadius: 30,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    ...THEME.glow,
  },
  nextBtnText: {
    color: 'white',
    fontSize: 17,
    fontWeight: 'bold',
    fontFamily: THEME.fonts.display,
  },
});
