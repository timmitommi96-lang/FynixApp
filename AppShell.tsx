import React from 'react';
import { View, StyleSheet, Dimensions, ActivityIndicator } from 'react-native';
import { useApp } from './AppContext';
import { THEME } from './theme';
import { SafeAreaView } from 'react-native-safe-area-context';

// Import Screens
import HomeScreen from './HomeScreen';
import BottomNav from './BottomNav';
import LoginScreen from './LoginScreen';
import OnboardingScreen from './OnboardingScreen';
import FeedScreen from './FeedScreen';
import HabitScreen from './HabitScreen';
import VocabScreen from './VocabScreen';
import ProfileScreen from './ProfileScreen';
import FocusScreen from './FocusScreen';
import LernzettelScreen from './LernzettelScreen';
import QuizFromMaterialScreen from './QuizFromMaterialScreen';
import MoneyScreen from './MoneyScreen';
import SplashScreen from './SplashScreen';
import FynixChatScreen from './FynixChatScreen';
import VoiceCallScreen from './VoiceCallScreen';
import SavedFactsScreen from './SavedFactsScreen';
import MusicSwipeModal from './MusicSwipeModal';
import MusicScreen from './MusicScreen'; // NEW

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const SCREENS_WITH_NAV = ['home', 'feed', 'habits', 'money', 'profile', 'vocab', 'lernzettel', 'quiz-material', 'music'];

export default function AppShell() {
  const { screen, preferences, isLoaded, theme } = useApp();
  const showNav = SCREENS_WITH_NAV.includes(screen);

  if (!isLoaded) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  const renderScreen = () => {
    switch (screen) {
      case 'splash': return <SplashScreen />;
      case 'login': return <LoginScreen />;
      case 'onboarding': return <OnboardingScreen />;
      case 'home': return <HomeScreen />;
      case 'feed': return <FeedScreen />;
      case 'habits': return <HabitScreen />;
      case 'vocab': return <VocabScreen />;
      case 'profile': return <ProfileScreen />;
      case 'focus': return <FocusScreen />;
      case 'lernzettel': return <LernzettelScreen />;
      case 'quiz-material': return <QuizFromMaterialScreen />;
      case 'money': return <MoneyScreen />;
      case 'fynix-chat': return <FynixChatScreen />;
      case 'voice-call': return <VoiceCallScreen />;
      case 'saved-facts': return <SavedFactsScreen />;
      case 'music': return <MusicScreen />;
      default: return <HomeScreen />;
    }
  };

  return (
    <View style={styles.container}>
      {/* Ambient glow synced with accent */}
      <View style={[styles.ambientGlow, { backgroundColor: theme.colors.glow }]} />
      <View style={[styles.ambientGlowBottom, { backgroundColor: theme.colors.glowStrong }]} />

      <SafeAreaView style={styles.content} edges={['left', 'right']}>
        <View style={styles.screenWrapper}>
          {renderScreen()}
        </View>
      </SafeAreaView>

      {showNav && <BottomNav />}

      {/* Global Modals */}
      <MusicSwipeModal />
    </View>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: THEME.colors.background,
  },
  container: {
    flex: 1,
    backgroundColor: THEME.colors.background,
  },
  ambientGlow: {
    position: 'absolute',
    top: -120,
    left: SCREEN_WIDTH / 2 - 200,
    width: 400,
    height: 400,
    borderRadius: 200,
  },
  ambientGlowBottom: {
    position: 'absolute',
    bottom: -80,
    right: -60,
    width: 300,
    height: 300,
    borderRadius: 150,
  },
  content: {
    flex: 1,
  },
  screenWrapper: {
    flex: 1,
  },
});
