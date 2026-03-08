import { useState } from 'react';
import { View, Text, Pressable, StyleSheet, ScrollView, Image, Dimensions, ImageBackground } from 'react-native';
import { useApp, type Habit } from './AppContext';
import { MASCOT } from './assets';
import { Plus, Check, X, Flame, Trash2, ArrowLeft, ChevronDown, ChevronUp } from 'lucide-react-native';
import Toast from 'react-native-toast-message';
import { THEME } from './theme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const PRESET_HABITS = {
  positive: [
    { name: '30 Min lesen 📚', xpValue: 20 },
    { name: 'Sport / Bewegung 💪', xpValue: 25 },
    { name: 'Gesund essen 🥗', xpValue: 15 },
    { name: '8h Schlaf 😴', xpValue: 20 },
    { name: 'Lernen 📝', xpValue: 30 },
    { name: 'Kein Handy 1h 📵', xpValue: 15 },
  ],
  negative: [
    { name: 'Fastfood gegessen 🍔', xpValue: -15 },
    { name: '3h+ Handy 📱', xpValue: -20 },
    { name: 'Nicht gelernt 😬', xpValue: -25 },
    { name: 'Zu spät ins Bett 🌙', xpValue: -10 },
    { name: 'Prokrastiniert 😴', xpValue: -15 },
  ],
};

export default function HabitScreen() {
  const { habits, addHabit, completeHabit, removeHabit, addXP, removeXP, setScreen, getRoast } = useApp();
  const [showAdd, setShowAdd] = useState(false);
  const [addType, setAddType] = useState<'positive' | 'negative'>('positive');
  const insets = useSafeAreaInsets();

  const todayHabits = habits;
  const completedCount = todayHabits.filter(h => h.completedToday).length;
  const progressPercent = todayHabits.length > 0 ? (completedCount / todayHabits.length) * 100 : 0;

  const handleComplete = (habit: Habit) => {
    if (habit.completedToday) return;
    completeHabit(habit.id);
    const multiplier = Math.max(1, habit.reps || 1);
    const totalXP = habit.xpValue * multiplier;
    if (totalXP > 0) {
      addXP(totalXP);
      Toast.show({ type: 'success', text1: `+${totalXP} XP! 🎉`, text2: habit.name });
    } else {
      removeXP(Math.abs(totalXP));
      Toast.show({ type: 'error', text1: getRoast(), text2: `${totalXP} XP 💀` });
    }
  };

  const handleAddPreset = (preset: { name: string; xpValue: number }) => {
    addHabit({
      name: preset.name,
      type: preset.xpValue > 0 ? 'positive' : 'negative',
      xpValue: preset.xpValue,
      reps: 1,
    });
    Toast.show({ type: 'success', text1: 'Ritual hinzugefügt! ✨' });
  };

  return (
    <View style={styles.container}>
      {/* Background with Ambient Glow */}
      <View style={styles.ambientGlow} />

      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <Pressable onPress={() => setScreen('home')} style={styles.backButton}>
          <ArrowLeft size={18} color={THEME.colors.foreground} />
        </Pressable>
        <Text style={styles.headerTitle}>Tägliche Rituale</Text>
        <View style={styles.statBadge}>
          <Flame size={14} color="#f97316" fill="#f97316" />
          <Text style={styles.statText}>{completedCount}/{todayHabits.length}</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Progress Card */}
        {todayHabits.length > 0 && (
          <View style={styles.progressCard}>
            <View style={styles.progressInfo}>
              <Text style={styles.progressLabel}>Tagesfortschritt</Text>
              <Text style={styles.progressValue}>{Math.round(progressPercent)}%</Text>
            </View>
            <View style={styles.progressBarBg}>
              <View style={[styles.progressBarFill, { width: `${progressPercent}%` }]} />
            </View>
          </View>
        )}

        {/* Habit List */}
        <View style={styles.listSection}>
          {todayHabits.length === 0 ? (
            <View style={styles.emptyState}>
              <Image source={{ uri: MASCOT.sleepy }} style={styles.emptyMascot} />
              <Text style={styles.emptyTitle}>Stille im Reich...</Text>
              <Text style={styles.emptySubtitle}>Lege deine täglichen Rituale fest, um XP zu sammeln.</Text>
            </View>
          ) : (
            todayHabits.map((habit) => (
              <View key={habit.id} style={[styles.habitCard, habit.completedToday && styles.habitDone]}>
                <Pressable
                  onPress={() => handleComplete(habit)}
                  style={[
                    styles.checkCircle,
                    habit.completedToday ? styles.checkDone : (habit.type === 'positive' ? styles.checkPositive : styles.checkNegative)
                  ]}
                >
                  {habit.completedToday ? (
                    <Check size={18} color="white" />
                  ) : (
                    habit.type === 'positive' ? <Check size={18} color="#22c55e" /> : <X size={18} color="#ef4444" />
                  )}
                </Pressable>

                <View style={styles.habitMain}>
                  <Text style={[styles.habitName, habit.completedToday && styles.textStruck]}>
                    {habit.name}
                  </Text>
                  <View style={styles.habitDetails}>
                    <Text style={[styles.xpLabel, habit.xpValue > 0 ? styles.xpPlus : styles.xpMinus]}>
                      {habit.xpValue > 0 ? '+' : ''}{habit.xpValue} XP
                    </Text>
                    {habit.streak > 0 && (
                      <View style={styles.streakSmall}>
                        <Flame size={10} color={THEME.colors.mutedForeground} fill={THEME.colors.mutedForeground} />
                        <Text style={styles.streakSmallText}>{habit.streak}d</Text>
                      </View>
                    )}
                  </View>
                </View>

                <Pressable onPress={() => removeHabit(habit.id)} style={styles.trashBtn}>
                  <Trash2 size={16} color="rgba(255,255,255,0.15)" />
                </Pressable>
              </View>
            ))
          )}
        </View>

        {/* Add Section */}
        <View style={styles.addSection}>
          <Pressable
            onPress={() => setShowAdd(!showAdd)}
            style={styles.addToggle}
          >
            <View style={styles.addToggleIcon}>
              <Plus size={20} color={THEME.colors.primary} />
            </View>
            <Text style={styles.addToggleText}>Neues Ritual schmieden</Text>
            {showAdd ? <ChevronUp size={18} color={THEME.colors.mutedForeground} /> : <ChevronDown size={18} color={THEME.colors.mutedForeground} />}
          </Pressable>

          {showAdd && (
            <View style={styles.addPanel}>
              <View style={styles.typeSelector}>
                <Pressable
                  onPress={() => setAddType('positive')}
                  style={[styles.typeOption, addType === 'positive' && styles.typeActivePos]}
                >
                  <Text style={[styles.typeText, addType === 'positive' && styles.typeTextActive]}>Tugend</Text>
                </Pressable>
                <Pressable
                  onPress={() => setAddType('negative')}
                  style={[styles.typeOption, addType === 'negative' && styles.typeActiveNeg]}
                >
                  <Text style={[styles.typeText, addType === 'negative' && styles.typeTextActive]}>Laster</Text>
                </Pressable>
              </View>

              <Text style={styles.panelLabel}>Vorschläge aus der Schatzkammer</Text>
              <View style={styles.presets}>
                {PRESET_HABITS[addType].map((preset) => (
                  <Pressable
                    key={preset.name}
                    onPress={() => handleAddPreset(preset)}
                    style={styles.presetItem}
                  >
                    <Text style={styles.presetItemText}>{preset.name}</Text>
                    <Plus size={14} color={THEME.colors.mutedForeground} />
                  </Pressable>
                ))}
              </View>
            </View>
          )}
        </View>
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
    top: -50,
    right: -50,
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
    paddingBottom: 16,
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
  statBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: THEME.colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: THEME.colors.cardBorder,
  },
  statText: {
    color: THEME.colors.foreground,
    fontSize: 13,
    fontWeight: 'bold',
    fontFamily: THEME.fonts.display,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 100,
  },
  progressCard: {
    backgroundColor: THEME.colors.card,
    borderRadius: THEME.radius.xl,
    padding: 20,
    borderWidth: 1,
    borderColor: THEME.colors.cardBorder,
    marginBottom: 24,
    ...THEME.glow,
  },
  progressInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  progressLabel: {
    color: THEME.colors.mutedForeground,
    fontSize: 14,
    fontWeight: '600',
  },
  progressValue: {
    color: THEME.colors.primary,
    fontSize: 18,
    fontWeight: 'bold',
    fontFamily: THEME.fonts.display,
  },
  progressBarBg: {
    height: 10,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 5,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: THEME.colors.primary,
    borderRadius: 5,
  },
  listSection: {
    gap: 12,
  },
  emptyState: {
    paddingVertical: 80,
    alignItems: 'center',
  },
  emptyMascot: {
    width: 120,
    height: 120,
    opacity: 0.3,
  },
  emptyTitle: {
    color: THEME.colors.foreground,
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 20,
    fontFamily: THEME.fonts.display,
  },
  emptySubtitle: {
    color: THEME.colors.mutedForeground,
    fontSize: 14,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
    paddingHorizontal: 20,
  },
  habitCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: THEME.colors.card,
    borderRadius: THEME.radius.xl,
    borderWidth: 1,
    borderColor: THEME.colors.cardBorder,
  },
  habitDone: {
    opacity: 0.6,
    borderColor: 'rgba(139, 92, 246, 0.2)',
  },
  checkCircle: {
    width: 44,
    height: 44,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkDone: {
    backgroundColor: THEME.colors.primary,
  },
  checkPositive: {
    backgroundColor: 'rgba(34, 197, 94, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(34, 197, 94, 0.2)',
  },
  checkNegative: {
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.2)',
  },
  habitMain: {
    flex: 1,
    marginLeft: 16,
  },
  habitName: {
    color: THEME.colors.foreground,
    fontSize: 15,
    fontWeight: 'bold',
  },
  textStruck: {
    textDecorationLine: 'line-through',
    opacity: 0.7,
  },
  habitDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 4,
  },
  xpLabel: {
    fontSize: 11,
    fontWeight: 'bold',
  },
  xpPlus: {
    color: '#22c55e',
  },
  xpMinus: {
    color: '#ef4444',
  },
  streakSmall: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  streakSmallText: {
    color: THEME.colors.mutedForeground,
    fontSize: 11,
    fontWeight: '600',
  },
  trashBtn: {
    padding: 8,
  },
  addSection: {
    marginTop: 24,
  },
  addToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: THEME.colors.card,
    borderRadius: THEME.radius.lg,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: 'rgba(139, 92, 246, 0.4)',
  },
  addToggleIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: 'rgba(139, 92, 246, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  addToggleText: {
    flex: 1,
    color: THEME.colors.foreground,
    fontWeight: 'bold',
    fontSize: 14,
  },
  addPanel: {
    marginTop: 12,
    backgroundColor: THEME.colors.card,
    borderRadius: THEME.radius.xl,
    padding: 20,
    borderWidth: 1,
    borderColor: THEME.colors.cardBorder,
  },
  typeSelector: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
  },
  typeOption: {
    flex: 1,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.03)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  typeActivePos: {
    backgroundColor: 'rgba(34, 197, 94, 0.1)',
    borderColor: 'rgba(34, 197, 94, 0.3)',
  },
  typeActiveNeg: {
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderColor: 'rgba(239, 68, 68, 0.3)',
  },
  typeText: {
    color: THEME.colors.mutedForeground,
    fontSize: 13,
    fontWeight: 'bold',
  },
  typeTextActive: {
    color: THEME.colors.foreground,
  },
  panelLabel: {
    color: THEME.colors.mutedForeground,
    fontSize: 11,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    marginBottom: 12,
    fontFamily: THEME.fonts.display,
  },
  presets: {
    gap: 8,
  },
  presetItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  presetItemText: {
    color: THEME.colors.foreground,
    fontSize: 14,
  },
});
