import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Modal, Image, Pressable, Dimensions } from 'react-native';
import { THEME } from '../theme';
import { playGlobalSound, stopGlobalSound, toggleGlobalSound } from '../services/audioService';
import { Song } from '../services/musicData';
import { Play, Pause, SkipForward, SkipBack, X, RotateCcw, RotateCw } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Audio } from 'expo-av';
import { Alert } from 'react-native';

const { width } = Dimensions.get('window');

interface PlayerModalProps {
    visible: boolean;
    songs: Song[];
    initialIndex: number;
    onClose: () => void;
}

export default function PlayerModal({ visible, songs, initialIndex, onClose }: PlayerModalProps) {
    const insets = useSafeAreaInsets();
    const [currentIndex, setCurrentIndex] = useState(initialIndex);
    const [isPlaying, setIsPlaying] = useState(false);
    const [positionMillis, setPositionMillis] = useState(0);
    const [durationMillis, setDurationMillis] = useState(0);

    // Track the global sound instance to allow seeking
    const soundRef = useRef<Audio.Sound | null>(null);

    // Only trigger play when the modal becomes visible
    useEffect(() => {
        if (visible && songs.length > 0) {
            setCurrentIndex(initialIndex);
            playSong(songs[initialIndex]);
        }
        // We only want to run this when `visible` or `initialIndex` changes drastically.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [visible, initialIndex]);

    // Handle cleanup separately when modal closes
    useEffect(() => {
        if (!visible) {
            stopGlobalSound();
            soundRef.current = null;
        }
    }, [visible]);

    const playSong = async (song: Song) => {
        console.log("PlayerModal is trying to play song:", song?.title, song?.audioUrl);
        if (!song || !song.audioUrl) {
            console.error("No valid song or audioUrl provided to playSong");
            return;
        }
        try {
            setPositionMillis(0);
            const sound = await playGlobalSound(song.audioUrl, (status: any) => {
                if (status.isLoaded) {
                    setPositionMillis(status.positionMillis);
                    if (status.durationMillis) {
                        setDurationMillis(status.durationMillis);
                    }
                    setIsPlaying(status.isPlaying);

                    if (status.didJustFinish) {
                        handleNext();
                    }
                }
            });
            soundRef.current = sound;
            setIsPlaying(true);
        } catch (e: any) {
            console.error("Player Modal Play Error", e);
            Alert.alert("Playback Error", `Failed to play: ${e.message || String(e)} URL: ${song.audioUrl}`);
        }
    };

    const handleTogglePlay = async () => {
        const nextState = !isPlaying;
        setIsPlaying(nextState);
        await toggleGlobalSound(nextState);
    };

    const handleNext = () => {
        if (currentIndex < songs.length - 1) {
            const nextIdx = currentIndex + 1;
            setCurrentIndex(nextIdx);
            playSong(songs[nextIdx]);
        }
    };

    const handlePrev = () => {
        if (currentIndex > 0) {
            const prevIdx = currentIndex - 1;
            setCurrentIndex(prevIdx);
            playSong(songs[prevIdx]);
        }
    };

    const handleSeek = async (millis: number) => {
        if (soundRef.current) {
            const newPos = Math.max(0, Math.min(positionMillis + millis, durationMillis));
            await soundRef.current.setPositionAsync(newPos);
            setPositionMillis(newPos);
        }
    };

    const handleClose = async () => {
        await stopGlobalSound();
        soundRef.current = null;
        onClose();
    };

    const formatTime = (millis: number) => {
        if (!millis || millis < 0) return '0:00';
        const totalSeconds = Math.floor(millis / 1000);
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = Math.floor(totalSeconds % 60);
        return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
    };

    if (!visible || songs.length === 0) return null;

    const currentSong = songs[currentIndex];

    return (
        <Modal animationType="slide" transparent={false} visible={visible} onRequestClose={handleClose}>
            <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>

                {/* Header */}
                <View style={styles.header}>
                    <Pressable onPress={handleClose} style={styles.iconBtn}>
                        <X color="white" size={24} />
                    </Pressable>
                    <Text style={styles.headerText}>Now Playing</Text>
                    <View style={{ width: 40 }} />
                </View>

                {/* Album Art */}
                <View style={styles.artContainer}>
                    <Image source={{ uri: currentSong?.coverUrl }} style={styles.artImage} />
                </View>

                {/* Info */}
                <View style={styles.infoContainer}>
                    <Text style={styles.title} numberOfLines={1}>{currentSong?.title}</Text>
                    <Text style={styles.artist} numberOfLines={1}>{currentSong?.artist}</Text>
                </View>

                {/* Scrubber / Progress */}
                <View style={styles.progressContainer}>
                    <View style={styles.progressBarBg}>
                        <View
                            style={[
                                styles.progressBarFill,
                                { width: `${durationMillis > 0 ? (positionMillis / durationMillis) * 100 : 0}%` }
                            ]}
                        />
                    </View>
                    <View style={styles.timeRow}>
                        <Text style={styles.timeText}>{formatTime(positionMillis)}</Text>
                        <Text style={styles.timeText}>{formatTime(durationMillis)}</Text>
                    </View>
                </View>

                {/* Controls */}
                <View style={styles.controlsRow}>
                    <Pressable onPress={() => handleSeek(-10000)} style={styles.iconBtn}>
                        <RotateCcw color="white" size={28} />
                    </Pressable>

                    <Pressable onPress={handlePrev} style={styles.iconBtn}>
                        <SkipBack color="white" size={36} />
                    </Pressable>

                    <Pressable onPress={handleTogglePlay} style={styles.playBtn}>
                        {isPlaying ? <Pause color="black" size={32} /> : <Play color="black" size={32} style={{ marginLeft: 4 }} />}
                    </Pressable>

                    <Pressable onPress={handleNext} style={styles.iconBtn}>
                        <SkipForward color="white" size={36} />
                    </Pressable>

                    <Pressable onPress={() => handleSeek(10000)} style={styles.iconBtn}>
                        <RotateCw color="white" size={28} />
                    </Pressable>
                </View>

            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#121212',
        paddingHorizontal: 24,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginVertical: 20,
    },
    headerText: {
        color: 'white',
        fontSize: 16,
        fontWeight: 'bold',
        fontFamily: THEME.fonts.display,
        letterSpacing: 1,
    },
    iconBtn: {
        padding: 8,
    },
    artContainer: {
        width: width - 48,
        aspectRatio: 1,
        borderRadius: 24,
        overflow: 'hidden',
        backgroundColor: '#222',
        alignSelf: 'center',
        marginVertical: 30,
        shadowColor: THEME.colors.primary,
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.2,
        shadowRadius: 20,
        elevation: 10,
    },
    artImage: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    infoContainer: {
        alignItems: 'flex-start',
        marginBottom: 30,
    },
    title: {
        color: 'white',
        fontSize: 26,
        fontWeight: 'bold',
        fontFamily: THEME.fonts.display,
        marginBottom: 8,
    },
    artist: {
        color: THEME.colors.mutedForeground,
        fontSize: 18,
        fontFamily: THEME.fonts.sans,
    },
    progressContainer: {
        marginBottom: 40,
    },
    progressBarBg: {
        height: 6,
        backgroundColor: 'rgba(255,255,255,0.2)',
        borderRadius: 3,
        overflow: 'hidden',
    },
    progressBarFill: {
        height: '100%',
        backgroundColor: THEME.colors.primary,
        borderRadius: 3,
    },
    timeRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 10,
    },
    timeText: {
        color: 'rgba(255,255,255,0.5)',
        fontSize: 12,
        fontFamily: THEME.fonts.sans,
    },
    controlsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    playBtn: {
        width: 72,
        height: 72,
        borderRadius: 36,
        backgroundColor: 'white',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: 'white',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
        elevation: 5,
    },
});
