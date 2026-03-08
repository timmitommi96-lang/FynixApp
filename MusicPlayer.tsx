import { useEffect, useRef } from 'react';
import { Audio } from 'expo-av';
import { useApp } from './AppContext';

export default function MusicPlayer() {
  const soundRef = useRef<Audio.Sound | null>(null);
  const { preferences, isLoaded } = useApp();

  useEffect(() => {
    if (!isLoaded) return;

    const setupAudio = async () => {
      try {
        await Audio.setAudioModeAsync({
          playsInSilentModeIOS: true,
          staysActiveInBackground: true,
        });

        if (!soundRef.current) {
          const { sound } = await Audio.Sound.createAsync(
            require('./fynix_intro_loop.mp3'),
            { isLooping: true, volume: 0.3, shouldPlay: false }
          );
          soundRef.current = sound;
        }

        if (preferences.musicEnabled) {
          await soundRef.current.playAsync();
        } else {
          await soundRef.current.pauseAsync();
        }
      } catch (err) {
        console.log("Audio setup error", err);
      }
    };

    setupAudio();

    return () => {
      soundRef.current?.unloadAsync();
      soundRef.current = null;
    };
  }, [preferences.musicEnabled, isLoaded]);

  return null;
}
