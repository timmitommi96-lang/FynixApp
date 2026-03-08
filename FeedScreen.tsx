import { useState, useCallback, useEffect, useRef } from 'react';
import { View, Text, Pressable, Image, StyleSheet, Dimensions, ScrollView, Modal, ActivityIndicator, ImageBackground } from 'react-native';
import { useApp } from './AppContext';
import { MASCOT, ICONS } from './assets';
import { ArrowLeft, Bookmark, Zap, HelpCircle, X, Check, ChevronRight } from 'lucide-react-native';
import Toast from 'react-native-toast-message';
import { THEME } from './theme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// If the image generation tool was used, we'd use the generated path here.
// For now, we'll use a placeholder or assume the user will provide/we'll link it.
const BACKGROUND_URI = 'https://images.unsplash.com/photo-1464802686167-b939a67e06a1?q=80&w=2070&auto=format&fit=crop';

export default function FeedScreen() {
  const { setScreen, user, preferences, addXP, removeXP, addSavedFact, savedFacts, feed } = useApp();
  const [activeIndex, setActiveIndex] = useState(0);
  const [containerHeight, setContainerHeight] = useState(SCREEN_HEIGHT);
  const insets = useSafeAreaInsets();

  // Quiz Modal State
  const [activeQuizItem, setActiveQuizItem] = useState<any>(null);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [quizResult, setQuizResult] = useState<'none' | 'correct' | 'wrong'>('none');
  const [quizFeedbackAI, setQuizFeedbackAI] = useState<string>('');

  const handleScroll = (e: any) => {
    const y = e.nativeEvent.contentOffset.y;
    const index = Math.round(y / containerHeight);
    if (index !== activeIndex) {
      setActiveIndex(index);
    }
  };

  const handleSave = (item: any) => {
    const isSaved = savedFacts.some((f) => f.title === item.title);
    if (isSaved) {
      Toast.show({ type: 'info', text1: 'Bereits gespeichert!' });
      return;
    }
    addSavedFact({
      category: item.category,
      title: item.title,
      content: item.content,
    });
    Toast.show({ type: 'success', text1: 'Fakt gespeichert! 🔖' });
  };

  const openQuiz = (item: any) => {
    setActiveQuizItem(item);
    setSelectedAnswer(null);
    setQuizResult('none');
  };

  const handleAnswer = async (idx: number) => {
    if (!activeQuizItem) return;
    setSelectedAnswer(idx);
    const correct = idx === activeQuizItem.quiz.correct;
    setQuizResult(correct ? 'correct' : 'wrong');

    if (correct) {
      addXP(25);
    } else {
      removeXP(5);
    }

    // Get AI Feedback
    import('./services/ai').then(async ({ generateQuizFeedback }) => {
      const feedback = await generateQuizFeedback(
        activeQuizItem.quiz.question,
        activeQuizItem.quiz.options[idx],
        activeQuizItem.quiz.options[activeQuizItem.quiz.correct],
        correct,
        user?.roastLevel || 3,
        preferences.language
      );
      setQuizFeedbackAI(feedback);
    });
  };

  const closeQuiz = () => {
    setActiveQuizItem(null);
    setSelectedAnswer(null);
    setQuizResult('none');
    setQuizFeedbackAI('');
  };

  return (
    <View style={styles.container}>
      {/* Background stays static for parallax-like feel or is per slide */}
      <ImageBackground
        source={{ uri: BACKGROUND_URI }}
        style={StyleSheet.absoluteFill}
        blurRadius={10}
      >
        <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(13, 11, 20, 0.7)' }]} />
      </ImageBackground>

      {/* Header Overlay */}
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <Pressable onPress={() => setScreen('home')} style={styles.backButton}>
          <ArrowLeft size={20} color="white" />
        </Pressable>
        <View style={styles.xpBadge}>
          <Image source={{ uri: ICONS.xp }} style={styles.xpIcon} />
          <Text style={styles.xpText}>{user?.xp || 0} XP</Text>
        </View>
      </View>

      {/* Full Screen Scroll Container */}
      <ScrollView
        pagingEnabled
        showsVerticalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        style={styles.scrollView}
        onLayout={(e) => setContainerHeight(e.nativeEvent.layout.height)}
      >
        {feed.map((item, idx) => {
          const isSaved = savedFacts.some((f) => f.title === item.title);

          return (
            <View key={idx} style={[styles.slide, { height: containerHeight }]}>
              <View style={styles.frostedCard}>
                <View style={styles.categoryRow}>
                  <View style={styles.categoryBadge}>
                    <Zap size={12} color={THEME.colors.gold} fill={THEME.colors.gold} />
                    <Text style={styles.categoryText}>{item.category}</Text>
                  </View>
                </View>

                <Text style={styles.title}>{item.title}</Text>
                <ScrollView style={styles.contentScroll} showsVerticalScrollIndicator={false}>
                  <Text style={styles.content}>{item.content}</Text>
                </ScrollView>

                <View style={styles.cardActions}>
                  <Pressable
                    onPress={() => handleSave(item)}
                    style={[styles.miniAction, isSaved && styles.miniActionActive]}
                  >
                    <Bookmark size={18} color={isSaved ? THEME.colors.gold : THEME.colors.mutedForeground} />
                    <Text style={[styles.miniActionText, isSaved && { color: THEME.colors.gold }]}>Merken</Text>
                  </Pressable>

                  <Pressable
                    onPress={() => openQuiz(item)}
                    style={styles.quizCta}
                  >
                    <Text style={styles.quizCtaText}>Quiz starten</Text>
                    <ChevronRight size={16} color="white" />
                  </Pressable>
                </View>
              </View>
            </View>
          );
        })}
      </ScrollView>

      {/* Quiz Modal */}
      <Modal visible={!!activeQuizItem} animationType="fade" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Wissens-Check</Text>
              <Pressable onPress={closeQuiz} style={styles.closeBtn}>
                <X size={20} color={THEME.colors.foreground} />
              </Pressable>
            </View>

            <ScrollView contentContainerStyle={styles.modalBody} showsVerticalScrollIndicator={false}>
              <Text style={styles.quizQuestion}>{activeQuizItem?.quiz.question}</Text>

              <View style={styles.optionsList}>
                {activeQuizItem?.quiz.options.map((opt: string, idx: number) => {
                  const isSelected = selectedAnswer === idx;
                  const isRight = idx === activeQuizItem.quiz.correct;
                  const showResult = selectedAnswer !== null;

                  return (
                    <Pressable
                      key={idx}
                      onPress={() => selectedAnswer === null && handleAnswer(idx)}
                      style={[
                        styles.optionBtn,
                        showResult && isRight && styles.optionRight,
                        showResult && isSelected && !isRight && styles.optionWrong,
                        showResult && !isSelected && !isRight && { opacity: 0.5 }
                      ]}
                    >
                      <Text style={styles.optionText}>{opt}</Text>
                      {showResult && isRight && <Check size={18} color="#22c55e" />}
                      {showResult && isSelected && !isRight && <X size={18} color="#ef4444" />}
                    </Pressable>
                  );
                })}
              </View>

              {quizResult !== 'none' && (
                <View style={styles.resultView}>
                  <Image
                    source={{ uri: quizResult === 'correct' ? MASCOT.happy : MASCOT.crying }}
                    style={styles.resultMascot}
                  />
                  {quizFeedbackAI ? (
                    <View style={styles.feedbackCard}>
                      <Text style={styles.feedbackContent}>"{quizFeedbackAI}"</Text>
                    </View>
                  ) : (
                    <ActivityIndicator color={THEME.colors.primary} style={{ marginVertical: 20 }} />
                  )}
                  <Pressable onPress={closeQuiz} style={styles.finishBtn}>
                    <Text style={styles.finishBtnText}>Verstanden</Text>
                  </Pressable>
                </View>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.colors.background,
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  xpBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  xpIcon: {
    width: 16,
    height: 16,
  },
  xpText: {
    color: 'white',
    fontSize: 13,
    fontWeight: 'bold',
    fontFamily: THEME.fonts.display,
  },
  scrollView: {
    flex: 1,
  },
  slide: {
    width: SCREEN_WIDTH,
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  frostedCard: {
    backgroundColor: THEME.colors.card,
    borderRadius: THEME.radius.xxl,
    padding: 24,
    borderWidth: 1,
    borderColor: THEME.colors.cardBorder,
    minHeight: 400,
    justifyContent: 'space-between',
    ...THEME.glow,
  },
  categoryRow: {
    marginBottom: 16,
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: 'rgba(245, 200, 66, 0.1)',
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  categoryText: {
    color: THEME.colors.gold,
    fontSize: 11,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: THEME.colors.foreground,
    marginBottom: 16,
    fontFamily: THEME.fonts.display,
    lineHeight: 34,
  },
  contentScroll: {
    maxHeight: 250,
  },
  content: {
    fontSize: 17,
    color: THEME.colors.foreground,
    lineHeight: 26,
    opacity: 0.9,
  },
  cardActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 24,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.05)',
  },
  miniAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  miniActionActive: {
    // Styling for saved state
  },
  miniActionText: {
    color: THEME.colors.mutedForeground,
    fontSize: 14,
    fontWeight: '600',
  },
  quizCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: THEME.colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 14,
    ...THEME.glow,
  },
  quizCtaText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
    fontFamily: THEME.fonts.display,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.85)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: THEME.colors.background,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    height: '85%',
    borderWidth: 1,
    borderColor: THEME.colors.cardBorder,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 24,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: THEME.colors.foreground,
    fontFamily: THEME.fonts.display,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: THEME.colors.card,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBody: {
    padding: 24,
  },
  quizQuestion: {
    fontSize: 22,
    fontWeight: 'bold',
    color: THEME.colors.foreground,
    textAlign: 'center',
    marginBottom: 32,
    fontFamily: THEME.fonts.display,
    lineHeight: 30,
  },
  optionsList: {
    gap: 12,
  },
  optionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 18,
    borderRadius: THEME.radius.xl,
    backgroundColor: THEME.colors.card,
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
  resultView: {
    marginTop: 32,
    alignItems: 'center',
  },
  resultMascot: {
    width: 100,
    height: 100,
    resizeMode: 'contain',
    marginBottom: 20,
  },
  feedbackCard: {
    backgroundColor: THEME.colors.card,
    padding: 20,
    borderRadius: THEME.radius.lg,
    borderWidth: 1,
    borderColor: THEME.colors.cardBorder,
    width: '100%',
    marginBottom: 24,
  },
  feedbackContent: {
    color: THEME.colors.foreground,
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
    fontStyle: 'italic',
  },
  finishBtn: {
    width: '100%',
    height: 56,
    backgroundColor: THEME.colors.primary,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    ...THEME.glow,
  },
  finishBtnText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    fontFamily: THEME.fonts.display,
  },
});
