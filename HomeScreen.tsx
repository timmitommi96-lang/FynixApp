import { useState } from 'react';
import { View, Text, ScrollView, Pressable, Image, StyleSheet, Dimensions } from 'react-native';
import { useApp } from './AppContext';
import { MASCOT, ICONS, AVATARS, type AvatarKey, getLevelInfo, getStreakBonus } from './assets';
import { Zap, Gift, Target, Trophy, ChevronRight, ImagePlus, FileDown, MessageCircle, Coffee, Settings, Bookmark, Music, Wallet } from 'lucide-react-native';
import Toast from 'react-native-toast-message';
import { useT } from './i18n';
import { THEME } from './theme';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_GAP = 12;
const CARD_WIDTH = (SCREEN_WIDTH - 40 - CARD_GAP) / 2;

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const {
    user,
    setScreen,
    getMascotMood,
    jokers,
    chests,
    vocabLists,
    theme,
    setMusicModalVisible,
  } = useApp();

  if (!user) return null;

  const level = getLevelInfo(user.xp);
  const mood = getMascotMood();
  const bonus = getStreakBonus(user.streak);
  const avatar = AVATARS[user.avatar];
  const greeting = getGreeting();

  function getGreeting() {
    const h = new Date().getHours();
    if (h < 6) return 'Nachtschicht? 🌙';
    if (h < 12) return 'Guten Morgen! ☀️';
    if (h < 17) return 'Hey! 👋';
    if (h < 21) return 'Guten Abend! 🌅';
    return 'Noch wach? 🌙';
  }

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Header ── */}
        <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
          <View style={styles.headerLeft}>
            <Pressable onPress={() => setScreen('profile')}>
              <View style={[styles.avatarRing, { borderColor: theme.colors.primary }]}>
                <Image source={{ uri: AVATARS[user?.avatar as AvatarKey || 'gamer'].src }} style={styles.avatar} />
              </View>
            </Pressable>
            <View>
              <Text style={styles.greetingText}>{greeting}</Text>
              <Text style={styles.nameText}>{user.name || 'Gast'}</Text>
            </View>
          </View>

          <View style={styles.headerRight}>
            <View style={styles.statBadge}>
              <Image source={{ uri: ICONS.streak }} style={styles.statIcon} />
              <Text style={styles.statValue}>{user.streak}</Text>
            </View>
            <View style={styles.statBadge}>
              <Image source={{ uri: ICONS.xp }} style={styles.statIcon} />
              <Text style={styles.statValue}>{user.xp}</Text>
            </View>
          </View>
        </View>

        {/* ── Level Progress ── */}
        <View style={styles.levelSection}>
          <View style={styles.levelRow}>
            <Text style={styles.levelTitle}>Lv. {level.level} – {level.title}</Text>
            <Text style={styles.levelXp}>{user.xp} / {level.nextThresh} XP</Text>
          </View>
          <View style={[styles.progressTrack, { borderColor: theme.colors.cardBorder }]}>
            <View style={[styles.progressFill, { width: `${Math.min(level.pct, 100)}%`, backgroundColor: theme.colors.primary }]} />
          </View>
          {bonus > 0 && (
            <Text style={styles.bonusText}>🔥 Streak-Bonus: +{bonus}% XP</Text>
          )}
        </View>

        {/* ── Mascot CTA Card ── */}
        <Pressable onPress={() => setScreen('feed')}>
          <View style={[styles.mascotCard, { borderColor: theme.colors.glowStrong }]}>
            <View style={[styles.mascotGlow, { backgroundColor: theme.colors.glow }]} />
            <Image source={{ uri: MASCOT[getMascotMood()] }} style={styles.mascotImage} />
            <View style={styles.mascotContent}>
              <Text style={styles.mascotMessage}>{getMascotMood() === 'thinking' ? 'Fynix überlegt...' : 'Hey! Was lernen wir heute?'}</Text>
              <Pressable style={[styles.feedCta, { backgroundColor: theme.colors.primary }]} onPress={() => setScreen('feed')}>
                <Text style={styles.feedCtaText}>Feed starten</Text>
              </Pressable>
            </View>
          </View>
        </Pressable>

        {/* ── Quick Actions Grid ── */}
        <View style={styles.grid}>
          <Pressable onPress={() => setScreen('focus')} style={styles.gridCard}>
            <View style={[styles.gridIconBox, { backgroundColor: theme.colors.glow }]}>
              <Trophy size={20} color={theme.colors.primary} />
            </View>
            <Text style={styles.gridLabel}>Lernen</Text>
            <Text style={styles.gridSub}>Fokus XP & Rang</Text>
          </Pressable>

          <Pressable onPress={() => setScreen('habits')} style={styles.gridCard}>
            <View style={[styles.gridIconBox, { backgroundColor: 'rgba(34, 197, 94, 0.1)' }]}>
              <Target size={20} color="#22c55e" />
            </View>
            <Text style={styles.gridLabel}>Habits</Text>
            <Text style={styles.gridSub}>Routinen</Text>
          </Pressable>

          <Pressable style={styles.gridCard} onPress={() => setScreen('fynix-chat')}>
            <View style={[styles.gridIconBox, { backgroundColor: 'rgba(249, 115, 22, 0.15)' }]}>
              <MessageCircle size={22} color="#f97316" />
            </View>
            <Text style={styles.gridLabel}>Chat</Text>
            <Text style={styles.gridSub}>Frag Fynix</Text>
          </Pressable>

          <Pressable style={styles.gridCard} onPress={() => { }}>
            <View style={[styles.gridIconBox, { backgroundColor: 'rgba(236, 72, 153, 0.15)' }]}>
              <Gift size={22} color="#ec4899" />
            </View>
            <Text style={styles.gridLabel}>Truhen</Text>
            <Text style={styles.gridSub}>{chests} verfügbar</Text>
          </Pressable>

          <Pressable style={styles.gridCard} onPress={() => setScreen('money')}>
            <View style={[styles.gridIconBox, { backgroundColor: 'rgba(56, 189, 248, 0.15)' }]}>
              <Wallet size={22} color="#38bdf8" />
            </View>
            <Text style={styles.gridLabel}>Money</Text>
            <Text style={styles.gridSub}>Finanzen</Text>
          </Pressable>

          <Pressable style={styles.gridCard} onPress={() => setScreen('profile')}>
            <View style={[styles.gridIconBox, { backgroundColor: THEME.colors.goldSoft }]}>
              <Settings size={22} color={THEME.colors.gold} />
            </View>
            <Text style={styles.gridLabel}>Profil</Text>
            <Text style={styles.gridSub}>Lv. {level.level}</Text>
          </Pressable>
        </View>

        {/* ── Learning Section ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Lernen mit FYNIX</Text>

          <Pressable style={styles.listCard} onPress={() => setScreen('quiz-material')}>
            <View style={[styles.listIconBox, { backgroundColor: theme.colors.glow }]}>
              <ImagePlus size={22} color={theme.colors.primary} />
            </View>
            <View style={styles.listCardContent}>
              <Text style={styles.listCardTitle}>Quiz aus Lehrstoff</Text>
              <Text style={styles.listCardSub}>Bild oder Text → Quiz</Text>
            </View>
            <ChevronRight size={18} color={THEME.colors.mutedForeground} />
          </Pressable>

          <Pressable style={styles.listCard} onPress={() => setScreen('lernzettel')}>
            <View style={[styles.listIconBox, { backgroundColor: theme.colors.glow }]}>
              <FileDown size={22} color={THEME.accents.green.primary} />
            </View>
            <View style={styles.listCardContent}>
              <Text style={styles.listCardTitle}>Lernzettel als PDF</Text>
              <Text style={styles.listCardSub}>Thema → PDF erstellen</Text>
            </View>
            <ChevronRight size={18} color={THEME.colors.mutedForeground} />
          </Pressable>

          <Pressable style={styles.listCard} onPress={() => setScreen('vocab')}>
            <View style={[styles.listIconBox, { backgroundColor: theme.colors.glow }]}>
              <Bookmark size={22} color={THEME.accents.blue.primary} />
            </View>
            <View style={styles.listCardContent}>
              <Text style={styles.listCardTitle}>Vokabeln</Text>
              <Text style={styles.listCardSub}>{vocabLists.length} Listen</Text>
            </View>
            <ChevronRight size={18} color={THEME.colors.mutedForeground} />
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

function getMascotMessage(mood: string, streak: number): string {
  if (mood === 'throne') return 'Boss-Mode aktiviert. Du regierst den Feed 👑';
  if (mood === 'laughing') return `${streak} Tage Streak! Du bist on fire! 🔥`;
  if (mood === 'happy') return 'Nice! Heute läuft\'s richtig gut ✨';
  if (mood === 'thinking') return 'Focus an. Neues Wissen, neues Level 🧠';
  if (mood === 'sleepy') return 'Zeit aufzuwachen. Ein Swipe und du bist drin 😴';
  if (mood === 'crying') return 'Dein Streak ist weg... Komm schon! 😤';
  if (mood === 'smug') return 'Bereit für heute? Lass uns was lernen! 💪';
  return 'Hey! Scroll dich schlau! 📚';
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
  },

  /* ── Header ── */
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatarRing: {
    width: 46,
    height: 46,
    borderRadius: 23,
    borderWidth: 2,
    borderColor: THEME.colors.primary,
    overflow: 'hidden',
    ...THEME.glow,
  },
  avatar: {
    width: '100%',
    height: '100%',
  },
  greetingText: {
    fontSize: 12,
    color: THEME.colors.mutedForeground,
  },
  nameText: {
    fontSize: 15,
    fontWeight: 'bold',
    color: THEME.colors.foreground,
    fontFamily: THEME.fonts.display,
  },
  headerRight: {
    flexDirection: 'row',
    gap: 8,
  },
  statBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: THEME.colors.card,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: THEME.colors.cardBorder,
  },
  statIcon: {
    width: 18,
    height: 18,
  },
  statValue: {
    fontSize: 13,
    fontWeight: 'bold',
    color: THEME.colors.foreground,
    fontFamily: THEME.fonts.display,
  },

  /* ── Level ── */
  levelSection: {
    paddingHorizontal: 20,
    marginTop: 4,
  },
  levelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  levelTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: THEME.colors.foreground,
    fontFamily: THEME.fonts.display,
  },
  levelXp: {
    fontSize: 12,
    color: THEME.colors.mutedForeground,
  },
  progressTrack: {
    height: 10,
    borderRadius: 5,
    backgroundColor: THEME.colors.muted,
    borderWidth: 1,
    borderColor: THEME.colors.cardBorder,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 5,
    backgroundColor: THEME.colors.primary,
  },
  bonusText: {
    fontSize: 11,
    color: THEME.colors.gold,
    marginTop: 4,
  },

  /* ── Mascot CTA ── */
  mascotCard: {
    marginHorizontal: 20,
    marginTop: 20,
    borderRadius: THEME.radius.xxl,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    backgroundColor: THEME.colors.card,
    borderWidth: 1,
    borderColor: THEME.colors.glowStrong,
    overflow: 'hidden',
    ...THEME.glow,
  },
  mascotGlow: {
    position: 'absolute',
    top: -30,
    left: -30,
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: THEME.colors.glow,
  },
  mascotImage: {
    width: 80,
    height: 80,
    resizeMode: 'contain',
  },
  mascotContent: {
    flex: 1,
  },
  mascotMessage: {
    fontSize: 14,
    fontWeight: 'bold',
    color: THEME.colors.foreground,
    fontFamily: THEME.fonts.display,
    lineHeight: 20,
  },
  feedCta: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    backgroundColor: THEME.colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 14,
  },
  feedCtaText: {
    color: 'white',
    fontSize: 13,
    fontWeight: 'bold',
    fontFamily: THEME.fonts.display,
  },

  /* ── Grid ── */
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 20,
    marginTop: 20,
    gap: CARD_GAP,
  },
  gridCard: {
    width: CARD_WIDTH,
    backgroundColor: THEME.colors.card,
    padding: 16,
    borderRadius: THEME.radius.xl,
    borderWidth: 1,
    borderColor: THEME.colors.cardBorder,
  },
  gridIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  gridLabel: {
    fontSize: 15,
    fontWeight: 'bold',
    color: THEME.colors.foreground,
    fontFamily: THEME.fonts.display,
  },
  gridSub: {
    fontSize: 12,
    color: THEME.colors.mutedForeground,
    marginTop: 2,
  },

  /* ── Learning Section ── */
  section: {
    paddingHorizontal: 20,
    marginTop: 28,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: THEME.colors.mutedForeground,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    marginBottom: 14,
    fontFamily: THEME.fonts.display,
  },
  listCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.colors.card,
    padding: 16,
    borderRadius: THEME.radius.xl,
    borderWidth: 1,
    borderColor: THEME.colors.cardBorder,
    marginBottom: CARD_GAP,
    gap: 14,
  },
  listIconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listCardContent: {
    flex: 1,
  },
  listCardTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: THEME.colors.foreground,
    fontFamily: THEME.fonts.display,
  },
  listCardSub: {
    fontSize: 12,
    color: THEME.colors.mutedForeground,
    marginTop: 2,
  },
});
