import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Dimensions,
    Image,
    Pressable,
    ActivityIndicator,
    Modal,
    Platform,
} from 'react-native';
import Swiper from 'react-native-deck-swiper';
import { Audio } from 'expo-av';
import * as Network from 'expo-network';
import { useApp } from './AppContext';
import { THEME } from './theme';
import { Song } from './services/musicData';
import { fetchSongsFromApi } from './services/musicApiService';
import { playGlobalSound, stopGlobalSound, toggleGlobalSound } from './services/audioService';
import { Heart, X, Music, Play, Pause, WifiOff, RefreshCcw, SkipBack, SkipForward, MoreHorizontal } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const CARD_WIDTH = SCREEN_WIDTH * 0.9;
const CARD_HEIGHT = SCREEN_HEIGHT * 0.75;

export default function MusicSwipeModal() {
    const { user, updateUser, theme, musicModalVisible, setMusicModalVisible } = useApp();
    const insets = useSafeAreaInsets();

    const [songs, setSongs] = useState<Song[]>([]);
    const [loading, setLoading] = useState(true);
    const [isOffline, setIsOffline] = useState(false);
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [positionMillis, setPositionMillis] = useState(0);
    const [durationMillis, setDurationMillis] = useState(30000);

    const formatTime = (millis: number) => {
        const totalSeconds = Math.floor(millis / 1000);
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = Math.floor(totalSeconds % 60);
        return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
    };

    const swiperRef = useRef<Swiper<Song>>(null);

    // Connectivity Check
    useEffect(() => {
        if (!musicModalVisible) return;

        const checkConn = async () => {
            const state = await Network.getNetworkStateAsync();
            if (!state.isConnected) {
                setIsOffline(true);
                setLoading(false);
            } else {
                setIsOffline(false);
                loadRecommendedSongs();
            }
        };
        checkConn();
    }, [musicModalVisible]);

    const loadRecommendedSongs = async () => {
        setLoading(true);
        const genre = user?.musicTaste?.genre || 'Pop';
        const artist = user?.topArtist;

        console.log("[Music] Loading songs for:", { genre, artist });

        // Fetch from real API (iTunes)
        const fetched = await fetchSongsFromApi({ genre, artist, limit: 30 });

        // Filter out already swiped
        const liked = user?.likedSongs || [];
        const disliked = user?.dislikedSongs || [];
        const filtered = fetched.filter(s => !liked.includes(String(s.id)) && !disliked.includes(String(s.id)));

        setSongs(filtered);
        setLoading(false);
    };

    const playSong = async (url: string) => {
        if (!url) return;
        try {
            setPositionMillis(0);

            await playGlobalSound(url, (status) => {
                if (status.isLoaded) {
                    setPositionMillis(status.positionMillis);
                    if (status.durationMillis) {
                        setDurationMillis(status.durationMillis);
                    }
                    setIsPlaying(status.isPlaying);
                }
            });
            setIsPlaying(true);
        } catch (err) {
            console.log("Audio Play Error", err);
        }
    };

    const stopSong = async () => {
        setIsPlaying(false);
        await stopGlobalSound();
    };

    const togglePlay = async () => {
        const nextState = !isPlaying;
        setIsPlaying(nextState);
        await toggleGlobalSound(nextState);
    };

    // Auto-play when Swiper changes song index
    useEffect(() => {
        if (songs.length > 0 && songs[currentIndex]) {
            playSong(songs[currentIndex].audioUrl);
        }
    }, [currentIndex, songs]);

    // Unload on unmount or close
    useEffect(() => {
        return () => {
            stopSong();
        };
    }, []);

    // Swiping Actions
    const handleSwipe = (index: number, direction: 'left' | 'right') => {
        const song = songs[index];
        if (!song) return;

        const id = String(song.id);
        if (direction === 'right') {
            updateUser({
                likedSongs: [...(user?.likedSongs || []), id],
                likedSongsMeta: [...(user?.likedSongsMeta || []), song]
            });
        } else {
            updateUser({ dislikedSongs: [...(user?.dislikedSongs || []), id] });
        }
        setCurrentIndex(index + 1);
    };

    if (!musicModalVisible) return null;

    return (
        <Modal
            animationType="slide"
            transparent={false}
            visible={musicModalVisible}
            onRequestClose={() => setMusicModalVisible(false)}
        >
            <View style={[styles.container, { backgroundColor: '#1a1a1a' }]}>
                {/* Background Decor */}
                <View style={[styles.glowTop, { backgroundColor: theme.colors.glow }]} />

                {/* Header Overlay */}
                <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
                    <Pressable onPress={() => setMusicModalVisible(false)} style={styles.closeBtn}>
                        <X color="white" size={24} />
                    </Pressable>
                    <Text style={styles.headerTitle}>Mixer</Text>
                    <View style={{ width: 40 }} />
                </View>

                <View style={styles.content}>
                    {loading ? (
                        <View style={styles.center}>
                            <ActivityIndicator size="large" color={theme.colors.primary} />
                            <Text style={styles.loadingText}>Vibes werden geladen...</Text>
                        </View>
                    ) : isOffline ? (
                        <View style={styles.center}>
                            <WifiOff size={64} color={THEME.colors.mutedForeground} />
                            <Text style={styles.errorTitle}>Offline</Text>
                            <Text style={styles.errorText}>Musik braucht Internet, Bro!</Text>
                            <Pressable style={[styles.retryBtn, { backgroundColor: theme.colors.primary }]} onPress={() => loadRecommendedSongs()}>
                                <RefreshCcw size={18} color="white" />
                                <Text style={styles.retryText}>Retry</Text>
                            </Pressable>
                        </View>
                    ) : songs.length === 0 ? (
                        <View style={styles.center}>
                            <Music size={64} color={THEME.colors.mutedForeground} />
                            <Text style={styles.errorTitle}>Leer</Text>
                            <Text style={styles.errorText}>Nichts mehr zum Swipen da.</Text>
                        </View>
                    ) : (
                        <Swiper
                            ref={swiperRef}
                            cards={songs}
                            renderCard={(song: Song) => (
                                <View style={styles.cardWrapper}>
                                    <View style={[styles.premiumCard, { backgroundColor: '#2a2a2a' }]}>
                                        {/* Album Art Section */}
                                        <View style={styles.artContainer}>
                                            <Image source={{ uri: song.coverUrl }} style={styles.largeArt} />
                                        </View>

                                        {/* Song Info Section */}
                                        <View style={styles.playerInfo}>
                                            <View style={styles.titleRow}>
                                                <View>
                                                    <Text style={styles.premiumTitle} numberOfLines={1}>{song.title}</Text>
                                                    <Text style={styles.premiumArtist} numberOfLines={1}>{song.artist}</Text>
                                                </View>
                                                <Pressable style={styles.moreBtn}>
                                                    <MoreHorizontal color="white" size={24} />
                                                </Pressable>
                                            </View>

                                            {/* Dynamic Progress Bar */}
                                            <View style={styles.progressContainer}>
                                                <View style={styles.progressBar}>
                                                    <View
                                                        style={[
                                                            styles.progressFill,
                                                            {
                                                                backgroundColor: theme.colors.primary,
                                                                width: `${durationMillis > 0 ? (positionMillis / durationMillis) * 100 : 0}%`
                                                            }
                                                        ]}
                                                    />
                                                </View>
                                                <View style={styles.timeRow}>
                                                    <Text style={styles.timeText}>{formatTime(positionMillis)}</Text>
                                                    <Text style={styles.timeText}>-{formatTime(durationMillis - positionMillis)}</Text>
                                                </View>
                                            </View>

                                            {/* Music Controls */}
                                            <View style={styles.controlsRow}>
                                                <Pressable onPress={() => swiperRef.current?.swipeLeft()}>
                                                    <SkipBack color="white" size={32} />
                                                </Pressable>
                                                <Pressable
                                                    onPress={togglePlay}
                                                    style={[styles.bigPlayBtn, { backgroundColor: 'white' }]}
                                                >
                                                    {isPlaying ? (
                                                        <Pause color="black" size={32} />
                                                    ) : (
                                                        <Play color="black" size={32} style={{ marginLeft: 4 }} />
                                                    )}
                                                </Pressable>
                                                <Pressable onPress={() => swiperRef.current?.swipeRight()}>
                                                    <SkipForward color="white" size={32} />
                                                </Pressable>
                                            </View>
                                        </View>
                                    </View>
                                </View>
                            )}
                            onSwipedLeft={(idx: number) => handleSwipe(idx, 'left')}
                            onSwipedRight={(idx: number) => handleSwipe(idx, 'right')}
                            cardIndex={currentIndex}
                            backgroundColor={'transparent'}
                            stackSize={2}
                            cardVerticalMargin={0}
                            cardHorizontalMargin={0}
                            verticalSwipe={false}
                            overlayLabels={{
                                left: {
                                    title: 'NAH',
                                    style: {
                                        label: { borderColor: '#FF4B4B', color: '#FF4B4B', borderWidth: 3, fontSize: 32, fontWeight: 'bold', padding: 10, borderRadius: 10, transform: [{ rotate: '15deg' }] },
                                        wrapper: { flexDirection: 'column', alignItems: 'flex-end', justifyContent: 'flex-start', marginTop: 80, marginLeft: -30, zIndex: 100 }
                                    }
                                },
                                right: {
                                    title: 'STABIL',
                                    style: {
                                        label: { borderColor: '#4ADE80', color: '#4ADE80', borderWidth: 3, fontSize: 32, fontWeight: 'bold', padding: 10, borderRadius: 10, transform: [{ rotate: '-15deg' }] },
                                        wrapper: { flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', marginTop: 80, marginLeft: 30, zIndex: 100 }
                                    }
                                }
                            }}
                        />
                    )}
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    glowTop: {
        position: 'absolute',
        top: -100,
        left: 0,
        right: 0,
        height: 400,
        borderRadius: 200,
        opacity: 0.2,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        zIndex: 50,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: 'white',
        fontFamily: THEME.fonts.display,
    },
    closeBtn: {
        padding: 8,
        backgroundColor: 'rgba(255,255,255,0.1)',
        borderRadius: 20,
    },
    content: {
        flex: 1,
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    loadingText: {
        color: THEME.colors.mutedForeground,
        marginTop: 15,
        fontFamily: THEME.fonts.sans,
    },
    cardWrapper: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: -60, // Shifted up
    },
    premiumCard: {
        width: CARD_WIDTH,
        height: CARD_HEIGHT,
        borderRadius: 40,
        padding: 24,
        justifyContent: 'space-between',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 20 },
        shadowOpacity: 0.5,
        shadowRadius: 30,
        elevation: 10,
    },
    artContainer: {
        width: '100%',
        aspectRatio: 1,
        borderRadius: 30,
        overflow: 'hidden',
        backgroundColor: '#333',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.3,
        shadowRadius: 15,
        elevation: 5,
    },
    largeArt: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    playerInfo: {
        marginTop: 20,
    },
    titleRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 24,
    },
    premiumTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: 'white',
        fontFamily: THEME.fonts.display,
        width: CARD_WIDTH * 0.6,
    },
    premiumArtist: {
        fontSize: 18,
        color: THEME.colors.mutedForeground,
        marginTop: 4,
        fontFamily: THEME.fonts.sans,
    },
    moreBtn: {
        padding: 4,
    },
    progressContainer: {
        width: '100%',
        marginBottom: 30,
    },
    progressBar: {
        height: 6,
        width: '100%',
        backgroundColor: 'rgba(255,255,255,0.1)',
        borderRadius: 3,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        borderRadius: 3,
    },
    timeRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 8,
    },
    timeText: {
        fontSize: 12,
        color: 'rgba(255,255,255,0.4)',
        fontWeight: '600',
    },
    controlsRow: {
        flexDirection: 'row',
        justifyContent: 'space-evenly',
        alignItems: 'center',
        marginBottom: 10,
    },
    bigPlayBtn: {
        width: 70,
        height: 70,
        borderRadius: 35,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#fff',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.2,
        shadowRadius: 10,
    },
    errorTitle: {
        fontSize: 32,
        fontWeight: 'bold',
        color: 'white',
        marginTop: 20,
        fontFamily: THEME.fonts.display,
    },
    errorText: {
        fontSize: 16,
        color: THEME.colors.mutedForeground,
        textAlign: 'center',
        marginTop: 10,
    },
    retryBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginTop: 30,
        paddingHorizontal: 30,
        paddingVertical: 15,
        borderRadius: 20,
    },
    retryText: {
        color: 'white',
        fontWeight: 'bold',
    },
});
