import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Image, TextInput, Switch, Modal, Dimensions } from 'react-native';
import { useApp } from './AppContext';
import { AVATARS, getLevelInfo, LEVEL_TITLES, type AvatarKey } from './assets';
import {
  Moon, Volume2, Palette, Globe, ChevronRight, LogOut,
  Shield, Flame, Star, Edit3, Check, X, Camera, Trophy,
  ArrowLeft, Bookmark
} from 'lucide-react-native';
import Toast from 'react-native-toast-message';
import { THEME } from './theme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function ProfileScreen() {
  const { user, updateUser, logout, setScreen, preferences, setTheme, setLanguage, setAccent, setMusicEnabled, theme, addFocusXP,
    getFocusRank,
  } = useApp();

  const rank = getFocusRank();
  const [showAvatars, setShowAvatars] = useState(false);
  const [isEditingName, setIsEditingName] = useState(false);
  const [tempName, setTempName] = useState(user?.name || '');
  const insets = useSafeAreaInsets();

  const levelInfo = getLevelInfo(user?.xp || 0);

  const handleAvatarChange = (key: AvatarKey) => {
    updateUser({ avatar: key });
    setShowAvatars(false);
    Toast.show({ type: 'success', text1: 'Avatar aktualisiert! ✨' });
  };

  const handleNameSave = () => {
    if (tempName.trim()) {
      updateUser({ name: tempName.trim() });
      setIsEditingName(false);
      Toast.show({ type: 'success', text1: 'Name gespeichert!' });
    }
  };

  const accentOptions = Object.keys(THEME.accents) as Array<keyof typeof THEME.accents>;

  return (
    <View style={styles.container}>
      <View style={[styles.ambientGlow, { backgroundColor: theme.colors.glow }]} />

      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <Pressable onPress={() => setScreen('home')} style={styles.backButton}>
          <ArrowLeft size={18} color={THEME.colors.foreground} />
        </Pressable>
        <Text style={styles.headerTitle}>Dein Charakter</Text>
        <Pressable onPress={() => logout()} style={styles.logoutButton}>
          <LogOut size={18} color="#ef4444" />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Profile Card */}
        <View style={styles.profileCard}>
          <Pressable onPress={() => setShowAvatars(true)} style={styles.avatarWrapper}>
            <View style={[styles.avatarInner, { borderColor: theme.colors.primary, backgroundColor: theme.colors.glow }]}>
              <Image source={{ uri: AVATARS[user?.avatar as AvatarKey || 'gamer'].src }} style={styles.avatar} />
            </View>
            <View style={[styles.editBadge, { backgroundColor: theme.colors.primary }]}>
              <Edit3 size={12} color="white" />
            </View>
          </Pressable>

          {isEditingName ? (
            <View style={styles.nameEditRow}>
              <TextInput
                value={tempName}
                onChangeText={setTempName}
                autoFocus
                style={styles.nameInput}
                onSubmitEditing={handleNameSave}
              />
              <Pressable onPress={handleNameSave} style={[styles.saveBtn, { backgroundColor: theme.colors.glow }]}>
                <Check size={20} color={theme.colors.primary} />
              </Pressable>
            </View>
          ) : (
            <Pressable onPress={() => setIsEditingName(true)} style={styles.nameRow}>
              <Text style={styles.userName}>{user?.name || 'Fynix User'}</Text>
              <Edit3 size={14} color={THEME.colors.mutedForeground} />
            </Pressable>
          )}

          <View style={[styles.rankBadge, { backgroundColor: theme.colors.glow, borderColor: theme.colors.glowStrong }]}>
            <Shield size={14} color={theme.colors.primary} />
            <Text style={[styles.rankText, { color: theme.colors.primary }]}>{LEVEL_TITLES[Math.min(levelInfo.level - 1, LEVEL_TITLES.length - 1)] || 'Anfänger'}</Text>
          </View>

          {/* Level Progress */}
          <View style={styles.progressBox}>
            <View style={styles.progressLabels}>
              <Text style={styles.progressLevel}>Level {levelInfo.level}</Text>
              <Text style={styles.progressXP}>{user?.xp || 0} / {levelInfo.nextThresh} XP</Text>
            </View>
            <View style={styles.progressBarBg}>
              <View style={[styles.progressBarFill, { width: `${Math.min(levelInfo.pct, 100)}%`, backgroundColor: theme.colors.primary }]} />
            </View>
          </View>

          {/* Focus Rank Progress */}
          <View style={[styles.progressBox, { marginTop: 20, paddingTop: 20, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.05)' }]}>
            <View style={styles.progressLabels}>
              <Text style={[styles.progressLevel, { color: theme.colors.gold }]}>Fokus: {rank.title}</Text>
              <Text style={styles.progressXP}>{user?.focusXP || 0} / {rank.nextThresh} FXP</Text>
            </View>
            <View style={styles.progressBarBg}>
              <View style={[styles.progressBarFill, { width: `${Math.min(rank.pct, 100)}%`, backgroundColor: theme.colors.gold }]} />
            </View>
          </View>
        </View>

        {/* Stats Section */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Flame size={20} color="#f97316" fill="#f97316" />
            <Text style={styles.statValue}>{user?.streak || 0}</Text>
            <Text style={styles.statLabel}>Tages-Streak</Text>
          </View>
          <View style={styles.statCard}>
            <Trophy size={20} color={theme.colors.gold} fill={theme.colors.gold} />
            <Text style={styles.statValue}>{rank.title}</Text>
            <Text style={styles.statLabel}>Fokus-Rang</Text>
          </View>
        </View>

        {/* Settings Group: Magic & Appearance */}
        <View style={styles.settingsGroup}>
          <Text style={styles.groupTitle}>Magie & Erscheinung</Text>

          <View style={styles.settingsItem}>
            <View style={[styles.settingsIcon, { backgroundColor: 'rgba(139, 92, 246, 0.1)' }]}>
              <Moon size={18} color={theme.colors.primary} />
            </View>
            <Text style={styles.settingsLabel}>Mitternachts-Modus</Text>
            <Switch
              value={preferences.theme === 'dark'}
              onValueChange={(val) => setTheme(val ? 'dark' : 'light')}
              trackColor={{ false: 'rgba(255,255,255,0.05)', true: theme.colors.primary }}
              thumbColor="white"
            />
          </View>

          <View style={styles.settingsItem}>
            <View style={[styles.settingsIcon, { backgroundColor: 'rgba(34, 211, 238, 0.1)' }]}>
              <Volume2 size={18} color="#06b6d4" />
            </View>
            <Text style={styles.settingsLabel}>Sphären-Klänge</Text>
            <Switch
              value={preferences.musicEnabled !== false}
              onValueChange={(val) => setMusicEnabled(val)}
              trackColor={{ false: 'rgba(255,255,255,0.05)', true: theme.colors.primary }}
              thumbColor="white"
            />
          </View>

          <View style={styles.settingsItem}>
            <View style={[styles.settingsIcon, { backgroundColor: 'rgba(236, 72, 153, 0.1)' }]}>
              <Palette size={18} color="#ec4899" />
            </View>
            <Text style={styles.settingsLabel}>Aura-Farbe</Text>
            <View style={styles.accentColors}>
              {accentOptions.map((key) => (
                <Pressable
                  key={key}
                  onPress={() => setAccent(key)}
                  style={[
                    styles.accentCircle,
                    { backgroundColor: THEME.accents[key].primary },
                    preferences.accent === key && styles.accentCircleActive,
                  ]}
                />
              ))}
            </View>
          </View>

          <View style={styles.settingsItem}>
            <View style={[styles.settingsIcon, { backgroundColor: 'rgba(34, 197, 94, 0.1)' }]}>
              <Globe size={18} color="#22c55e" />
            </View>
            <Text style={styles.settingsLabel}>Sprachauswahl</Text>
            <View style={styles.langBadge}>
              <Text style={styles.langText}>{(preferences.language || 'de').toUpperCase()}</Text>
            </View>
          </View>
        </View>

        {/* Quick Links */}
        <View style={styles.settingsGroup}>
          <Text style={styles.groupTitle}>(B)Logbuch & Dokumente</Text>
          <Pressable style={styles.linkItem} onPress={() => setScreen('saved-facts')}>
            <View style={[styles.settingsIcon, { backgroundColor: 'rgba(255, 255, 255, 0.05)' }]}>
              <Bookmark size={18} color={THEME.colors.foreground} />
            </View>
            <Text style={styles.settingsLabel}>Gespeicherte Pergamente</Text>
            <ChevronRight size={18} color={THEME.colors.mutedForeground} />
          </Pressable>

          <Pressable style={styles.linkItem} onPress={() => logout()}>
            <View style={[styles.settingsIcon, { backgroundColor: 'rgba(239, 68, 68, 0.1)' }]}>
              <LogOut size={18} color="#ef4444" />
            </View>
            <Text style={[styles.settingsLabel, { color: '#ef4444' }]}>Gilde verlassen</Text>
            <ChevronRight size={18} color={THEME.colors.mutedForeground} />
          </Pressable>
        </View>
      </ScrollView>

      {/* Avatar Picker Modal */}
      <Modal visible={showAvatars} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <Pressable style={styles.modalDismiss} onPress={() => setShowAvatars(false)} />
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Wähle dein Abbild</Text>
              <Pressable onPress={() => setShowAvatars(false)} style={styles.closeBtn}>
                <X size={22} color={THEME.colors.foreground} />
              </Pressable>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.avatarScroll}>
              {Object.entries(AVATARS).map(([key, img]) => (
                <Pressable key={key} onPress={() => handleAvatarChange(key as AvatarKey)} style={styles.avatarOption}>
                  <View style={[
                    styles.avatarFrame,
                    user?.avatar === key && { borderColor: theme.colors.primary, borderWidth: 3 },
                  ]}>
                    <Image source={{ uri: img.src }} style={styles.avatarLarge} />
                  </View>
                  <Text style={[styles.avatarName, user?.avatar === key && { color: theme.colors.primary }]}>{img.name}</Text>
                </Pressable>
              ))}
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
  ambientGlow: {
    position: 'absolute',
    top: -100,
    left: '20%',
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: THEME.colors.glow,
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
  logoutButton: {
    padding: 8,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 100,
  },
  profileCard: {
    backgroundColor: THEME.colors.card,
    borderRadius: THEME.radius.xxl,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: THEME.colors.cardBorder,
    marginBottom: 20,
    ...THEME.glow,
  },
  avatarWrapper: {
    position: 'relative',
    marginBottom: 20,
  },
  avatarInner: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: 'rgba(139, 92, 246, 0.05)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: THEME.colors.primary,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  editBadge: {
    position: 'absolute',
    bottom: 0,
    right: 4,
    backgroundColor: THEME.colors.primary,
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: THEME.colors.card,
  },
  userName: {
    color: THEME.colors.foreground,
    fontSize: 26,
    fontWeight: 'bold',
    fontFamily: THEME.fonts.display,
    marginRight: 10,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  nameEditRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 12,
  },
  nameInput: {
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 8,
    color: THEME.colors.foreground,
    fontSize: 20,
    fontWeight: 'bold',
    minWidth: 180,
    textAlign: 'center',
    borderWidth: 1,
    borderColor: THEME.colors.cardBorder,
  },
  saveBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: THEME.colors.glow,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rankBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.colors.glow,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 8,
    borderWidth: 1,
    borderColor: THEME.colors.glowStrong,
    marginBottom: 32,
  },
  rankText: {
    color: THEME.colors.primary,
    fontSize: 12,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  progressBox: {
    width: '100%',
  },
  progressLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  progressLevel: {
    color: THEME.colors.foreground,
    fontSize: 13,
    fontWeight: 'bold',
  },
  progressXP: {
    color: THEME.colors.mutedForeground,
    fontSize: 12,
    fontWeight: '600',
  },
  progressBarBg: {
    height: 10,
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderRadius: 5,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: THEME.colors.primary,
    borderRadius: 5,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 32,
  },
  statCard: {
    flex: 1,
    backgroundColor: THEME.colors.card,
    borderRadius: THEME.radius.xl,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: THEME.colors.cardBorder,
  },
  statValue: {
    color: THEME.colors.foreground,
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 10,
    fontFamily: THEME.fonts.display,
  },
  statLabel: {
    color: THEME.colors.mutedForeground,
    fontSize: 13,
    marginTop: 4,
    fontWeight: '600',
  },
  settingsGroup: {
    marginBottom: 32,
  },
  groupTitle: {
    color: THEME.colors.mutedForeground,
    fontSize: 12,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 2,
    marginBottom: 16,
    marginLeft: 4,
    fontFamily: THEME.fonts.display,
  },
  settingsItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.colors.card,
    padding: 18,
    borderRadius: THEME.radius.lg,
    borderWidth: 1,
    borderColor: THEME.colors.cardBorder,
    marginBottom: 12,
  },
  linkItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.02)',
    padding: 18,
    borderRadius: THEME.radius.lg,
    borderWidth: 1,
    borderColor: THEME.colors.cardBorder,
    marginBottom: 12,
  },
  settingsIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  settingsLabel: {
    flex: 1,
    color: THEME.colors.foreground,
    fontSize: 15,
    fontWeight: '600',
  },
  langBadge: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  langText: {
    color: THEME.colors.foreground,
    fontSize: 12,
    fontWeight: 'bold',
  },
  accentColors: {
    flexDirection: 'row',
    gap: 10,
  },
  accentCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  accentCircleActive: {
    borderColor: 'white',
    transform: [{ scale: 1.1 }],
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.9)',
    justifyContent: 'flex-end',
  },
  modalDismiss: {
    flex: 1,
  },
  modalContent: {
    backgroundColor: THEME.colors.background,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    padding: 24,
    paddingBottom: 40,
    borderWidth: 1,
    borderColor: THEME.colors.cardBorder,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 32,
  },
  modalTitle: {
    color: THEME.colors.foreground,
    fontSize: 22,
    fontWeight: 'bold',
    fontFamily: THEME.fonts.display,
  },
  closeBtn: {
    padding: 4,
  },
  avatarScroll: {
    gap: 24,
    paddingRight: 24,
  },
  avatarOption: {
    alignItems: 'center',
    gap: 10,
  },
  avatarFrame: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: 'rgba(255,255,255,0.03)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: THEME.colors.cardBorder,
  },
  avatarLarge: {
    width: 80,
    height: 80,
    borderRadius: 40,
  },
  avatarName: {
    color: THEME.colors.mutedForeground,
    fontSize: 13,
    fontWeight: 'bold',
  },
});
