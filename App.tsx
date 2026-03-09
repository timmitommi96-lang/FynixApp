import React from 'react';
import Toast from 'react-native-toast-message';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppProvider, useApp } from './AppContext';
import AppShell from './AppShell';
import MusicPlayer from './MusicPlayer';
import { Audio } from 'expo-av';

// Enable background playback and ignore silent mode
Audio.setAudioModeAsync({
  playsInSilentModeIOS: true,
  staysActiveInBackground: true,
  shouldDuckAndroid: true,
});

function AppContent() {
  const { isLoaded } = useApp();

  if (!isLoaded) return null;

  return (
    <>
      <MusicPlayer />
      <AppShell />
      <Toast />
    </>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <AppContent />
      </AppProvider>
    </SafeAreaProvider>
  );
}
