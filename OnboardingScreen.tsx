import { useState } from 'react';
import { View, Text, Pressable, StyleSheet, Image, Dimensions, ScrollView, TextInput, ActivityIndicator } from 'react-native';
import { useApp } from './AppContext';
import { analyzeArtist, getTasteRoast } from './services/musicAi';
import { MASCOT, AVATARS, type AvatarKey } from './assets';
import { THEME } from './theme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const STEPS = [
  {
    id: 'school',
    question: 'Was ist gerade dein größtes Schulproblem?',
    mascotText: 'Yo! Lass mich dich kurz kennenlernen, damit ich dir richtig helfen kann! 🔥',
    options: ['Lernen fühlt sich sinnlos an', 'Ich lerne zu spät', 'Handy killt meinen Fokus', 'Prüfungen stressen', 'Eigentlich läuft\'s'],
    multi: false,
    field: 'schoolProblem',
  },
  {
    id: 'artist',
    question: 'Wer ist dein absoluter Top-Artist?',
    mascotText: 'Musik sagt alles über einen Menschen... sag mir, wen du feierst! 🎧',
    options: [],
    multi: false,
    field: 'topArtist',
    isInput: true,
  },
  {
    id: 'grade',
    question: 'Wo steckst du gerade?',
    mascotText: 'Damit ich weiß, wie schwer die Sachen sein dürfen! 📚',
    options: ['Unterstufe (5-7)', 'Mittelstufe (8-10)', 'Oberstufe (11-13)'],
    multi: false,
    field: 'grade',
  },
  {
    id: 'learnTime',
    question: 'Wann lernst du meistens?',
    mascotText: 'Keine Sorge, ich urteile nicht... okay, vielleicht ein bisschen 😏',
    options: ['Am Klo 🚽', 'Heimlich nachts 🌙', 'Kurz vor Tests 😰', 'Geplant 📅'],
    multi: false,
    field: 'learnTime',
  },
  {
    id: 'motivation',
    question: 'Warum bist du hier?',
    mascotText: 'Ehrliche Antwort = bessere Ergebnisse! 💪',
    options: ['Bessere Noten', 'Weniger Zeit verschwenden', 'Disziplin aufbauen', 'Geld checken', 'Alles davon'],
    multi: false,
    field: 'motivation',
  },
  {
    id: 'habits',
    question: 'Was nervt dich an dir selbst?',
    mascotText: 'Mehrfachauswahl erlaubt – sei ehrlich zu dir! 😤',
    options: ['Zu viel Handy', 'Zu viel Fastfood', 'Zu viel Zocken', 'Zu wenig Schlaf', 'Keine Struktur'],
    multi: true,
    field: 'habits',
  },
  {
    id: 'roast',
    question: 'Wie streng darf Fynix sein?',
    mascotText: 'Ich kann nett sein... oder gnadenlos. Deine Wahl! 😈',
    options: ['Nett 😊', 'Freundlich aber ehrlich 🤝', 'Direkt und motivierend 💪', 'Kein Mitleid 😤', 'GNADENLOS 🔥💀'],
    multi: false,
    field: 'roastLevel',
  },
  {
    id: 'goal',
    question: 'Was wäre ein Win in 30 Tagen?',
    mascotText: 'Ein Ziel macht alles einfacher! 🎯',
    options: ['Bessere Note', 'Neue Routine', 'Weniger TikTok', 'Mehr Geld gespart'],
    multi: false,
    field: 'goal30',
  },
  {
    id: 'avatar',
    question: 'Wähl deinen Avatar!',
    mascotText: 'Wer willst du in Fynix sein? 🎭',
    options: [],
    multi: false,
    field: 'avatar',
    isAvatar: true,
  },
];

export default function OnboardingScreen() {
  const { updateUser, setScreen, user } = useApp();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [selectedMulti, setSelectedMulti] = useState<string[]>([]);
  const [inputText, setInputText] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const insets = useSafeAreaInsets();

  const current = STEPS[step];
  const totalSteps = STEPS.length;

  const handleSelect = (option: string) => {
    if (current.multi) {
      if (selectedMulti.includes(option)) {
        setSelectedMulti(selectedMulti.filter(o => o !== option));
      } else {
        setSelectedMulti([...selectedMulti, option]);
      }
    } else {
      let val: string | number = option;
      if (current.id === 'roast') {
        const roastStep = STEPS.find(s => s.id === 'roast');
        const options = (roastStep?.options || []) as any[];
        const index = options.indexOf(option);
        val = (index !== -1) ? index + 1 : 3;
      }
      advance({ [current.field]: val });
    }
  };

  const handleArtistSubmit = async () => {
    if (!inputText.trim()) return;
    setIsAnalyzing(true);
    const analysis = await analyzeArtist(inputText);
    setIsAnalyzing(false);

    advance({
      topArtist: inputText,
      musicTaste: analysis,
      mascotText: getTasteRoast(analysis)
    });
    setInputText('');
  };

  const advance = (extraData?: Record<string, any>) => {
    const data = { ...answers, ...extraData };
    if (current.multi) {
      data[current.field] = selectedMulti;
    }

    if (step === totalSteps - 1) {
      updateUser({
        ...data,
        onboarded: true,
        lastActive: new Date().toDateString(),
        streak: 1,
        xp: (user?.xp || 0) + 50,
      });
      setScreen('home');
      return;
    }

    setAnswers(data);
    setStep(s => s + 1);
    setSelectedMulti([]);
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top + 20 }]}>
      {/* Progress Dots */}
      <View style={styles.progressContainer}>
        {STEPS.map((_, i) => (
          <View
            key={i}
            style={[
              styles.progressDot,
              i <= step && styles.progressDotActive,
              i === step && { width: 24 },
            ]}
          />
        ))}
      </View>

      <View
        key={step}
        style={styles.content}
      >
        {/* Mascot Info */}
        <View style={styles.mascotArea}>
          <Image
            source={{ uri: step === totalSteps - 1 ? MASCOT.happy : MASCOT.neutral }}
            style={styles.mascot}
          />
          <View style={styles.bubble}>
            <Text style={styles.bubbleText}>{answers.mascotText || current.mascotText}</Text>
          </View>
        </View>

        <Text style={styles.question}>{current.question}</Text>

        <ScrollView showsVerticalScrollIndicator={false} style={styles.optionsArea}>
          {current.isAvatar ? (
            <View style={styles.avatarGrid}>
              {Object.entries(AVATARS).map(([key, av]) => (
                <Pressable
                  key={key}
                  onPress={() => advance({ avatar: key })}
                  style={styles.avatarCard}
                >
                  <Image source={{ uri: av.src }} style={styles.avatarImg} />
                  <Text style={styles.avatarLabel}>{key}</Text>
                </Pressable>
              ))}
            </View>
          ) : current.isInput ? (
            <View style={styles.inputArea}>
              <TextInput
                style={styles.textInput}
                placeholder="Artist Name hier..."
                placeholderTextColor={THEME.colors.mutedForeground}
                value={inputText}
                onChangeText={setInputText}
                autoFocus
                onSubmitEditing={handleArtistSubmit}
              />
              <Pressable
                onPress={handleArtistSubmit}
                style={[styles.nextBtn, !inputText.trim() && { opacity: 0.5 }]}
                disabled={isAnalyzing || !inputText.trim()}
              >
                {isAnalyzing ? (
                  <ActivityIndicator color="white" />
                ) : (
                  <Text style={styles.nextBtnText}>Analyse starten 🚀</Text>
                )}
              </Pressable>
            </View>
          ) : (
            <View style={styles.optionsList}>
              {current.options.map((opt) => {
                const isSelected = current.multi
                  ? selectedMulti.includes(opt)
                  : answers[current.field] === opt;
                return (
                  <Pressable
                    key={opt}
                    onPress={() => handleSelect(opt)}
                    style={[styles.optionBtn, isSelected && styles.optionBtnSelected]}
                  >
                    <Text style={[styles.optionText, isSelected && styles.optionTextSelected]}>
                      {opt}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          )}
        </ScrollView>

        {current.multi && selectedMulti.length > 0 && (
          <Pressable onPress={() => advance()} style={styles.nextBtn}>
            <Text style={styles.nextBtnText}>Weiter ({selectedMulti.length})</Text>
          </Pressable>
        )}

        <Pressable onPress={() => advance()} style={styles.skipBtn}>
          <Text style={styles.skipText}>Überspringen</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'black',
    paddingHorizontal: 20,
  },
  progressContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 40,
  },
  progressDot: {
    height: 6,
    width: 6,
    borderRadius: 3,
    backgroundColor: THEME.colors.border,
  },
  progressDotActive: {
    backgroundColor: THEME.colors.primary,
  },
  content: {
    flex: 1,
  },
  mascotArea: {
    alignItems: 'center',
    marginBottom: 32,
  },
  mascot: {
    width: 100,
    height: 100,
    resizeMode: 'contain',
    marginBottom: 16,
  },
  bubble: {
    backgroundColor: THEME.colors.card,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: THEME.colors.border,
    maxWidth: '90%',
  },
  bubbleText: {
    color: 'white',
    fontSize: 14,
    textAlign: 'center',
  },
  question: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    fontFamily: THEME.fonts.display,
    marginBottom: 24,
  },
  optionsArea: {
    flex: 1,
  },
  optionsList: {
    gap: 12,
  },
  optionBtn: {
    backgroundColor: THEME.colors.card,
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: THEME.colors.border,
  },
  optionBtnSelected: {
    borderColor: THEME.colors.primary,
    backgroundColor: 'rgba(139,92,246,0.1)',
  },
  optionText: {
    color: 'white',
    fontSize: 15,
    fontWeight: '600',
  },
  optionTextSelected: {
    color: THEME.colors.primary,
  },
  avatarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'center',
  },
  avatarCard: {
    width: (SCREEN_WIDTH - 64) / 3,
    alignItems: 'center',
    marginBottom: 16,
  },
  avatarImg: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginBottom: 8,
  },
  avatarLabel: {
    color: THEME.colors.mutedForeground,
    fontSize: 12,
    textTransform: 'capitalize',
  },
  nextBtn: {
    height: 56,
    backgroundColor: THEME.colors.primary,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },
  nextBtnText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  skipBtn: {
    padding: 20,
    alignItems: 'center',
  },
  skipText: {
    color: THEME.colors.mutedForeground,
    fontSize: 12,
  },
  inputArea: {
    gap: 16,
  },
  textInput: {
    backgroundColor: THEME.colors.card,
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: THEME.colors.border,
    color: 'white',
    fontSize: 16,
    fontFamily: THEME.fonts.display,
  },
});
