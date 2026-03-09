import React, { useState, useRef, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Dimensions,
    Image,
    Animated,
    PanResponder,
    Pressable,
} from 'react-native';
import { Audio } from 'expo-av';
import { useApp } from './AppContext';
import { THEME } from './theme';
import { getRecommendedSongs, SONGS, type Song } from './services/musicData';
import { Heart, X, Music, Play, Pause } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const SWIPE_THRESHOLD = 0.25 * SCREEN_WIDTH;

export default function MusicSwipeScreen() {
    const { user, updateUser, theme } = useApp();
    const insets = useSafeAreaInsets();

    const [songs, setSongs] = useState<Song[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);

    const position = useRef(new Animated.ValueXY()).current;
    const soundRef = useRef<Audio.Sound | null>(null);

    // Initialize songs based on taste
    useEffect(() => {
        const genre = user?.musicTaste?.genre || 'Mixed Vibes';
        const recommended = getRecommendedSongs(genre, user?.likedSongs, user?.dislikedSongs);
        setSongs(recommended);
    }, [user?.musicTaste?.genre]);

    // Handle Audio Playback
    useEffect(() => {
        const currentSong = songs[currentIndex];
        if (currentSong) {
            playSnippet(currentSong.audioUrl);
        }
        return () => {
            unloadAudio();
        };
    }, [currentIndex, songs]);

    const unloadAudio = async () => {
        if (soundRef.current) {
            await soundRef.current.unloadAsync();
            soundRef.current = null;
        }
    };

    const playSnippet = async (url: string) => {
        try {
            await unloadAudio();
            const { sound } = await Audio.Sound.createAsync(
                { uri: url },
                { shouldPlay: true, volume: 1.0 }
            );
            soundRef.current = sound;
            setIsPlaying(true);

            // Stop after 10 seconds
            setTimeout(async () => {
                if (soundRef.current) {
                    await soundRef.current.stopAsync();
                    setIsPlaying(false);
                }
            }, 10000);
        } catch (err) {
            console.log("Audio play error", err);
        }
    };

    const togglePlay = async () => {
        if (!soundRef.current) return;
        if (isPlaying) {
            await soundRef.current.pauseAsync();
        } else {
            await soundRef.current.playAsync();
        }
        setIsPlaying(!isPlaying);
    };

    // PanResponder for Swiping
    const panResponder = useRef(
        PanResponder.create({
            onStartShouldSetPanResponder: () => true,
            onPanResponderMove: (evt, gestureState) => {
                position.setValue({ x: gestureState.dx, y: gestureState.dy });
            },
            onPanResponderRelease: (evt, gestureState) => {
                if (gestureState.dx > SWIPE_THRESHOLD) {
                    forceSwipe('right');
                } else if (gestureState.dx < -SWIPE_THRESHOLD) {
                    forceSwipe('left');
                } else {
                    resetPosition();
                }
            },
        })
    ).current;

    const forceSwipe = (direction: 'left' | 'right') => {
        const x = direction === 'right' ? SCREEN_WIDTH + 100 : -SCREEN_WIDTH - 100;
        Animated.timing(position, {
            toValue: { x, y: 0 },
            duration: 250,
            useNativeDriver: false,
        }).start(() => onSwipeComplete(direction));
    };

    const onSwipeComplete = (direction: 'left' | 'right') => {
        const item = songs[currentIndex];

        // Save locally to AppContext
        if (direction === 'right') {
            updateUser({ likedSongs: [...(user?.likedSongs || []), item.id] });
        } else {
            updateUser({ dislikedSongs: [...(user?.dislikedSongs || []), item.id] });
        }

        position.setValue({ x: 0, y: 0 });
        setCurrentIndex(prev => prev + 1);
    };

    const resetPosition = () => {
        Animated.spring(position, {
            toValue: { x: 0, y: 0 },
            useNativeDriver: false,
        }).start();
    };

    const getCardStyle = () => {
        const rotate = position.x.interpolate({
            inputRange: [-SCREEN_WIDTH * 1.5, 0, SCREEN_WIDTH * 1.5],
            outputRange: ['-30deg', '0deg', '30deg'],
        });

        return {
            ...position.getLayout(),
            transform: [{ rotate }],
        };
    };

    const renderCards = () => {
        if (currentIndex >= songs.length) {
            return (
                <View style={styles.emptyContainer}>
                    <Music size={60} color={theme.colors.mutedForeground} />
                    <Text style={styles.emptyTitle}>Alle Songs durch!</Text>
                    <Text style={styles.emptySubtitle}>Du hast alles gehört, was Fynix für dich hat.</Text>
                    <Pressable
                        onPress={() => setCurrentIndex(0)}
                        style={[styles.resetBtn, { backgroundColor: theme.colors.primary }]}
                    >
                        <Text style={styles.resetBtnText}>Nochmal von vorn</Text>
                    </Pressable>
                </View>
            );
        }

        return songs
            .map((item, i) => {
                if (i < currentIndex) return null;

                if (i === currentIndex) {
                    return (
                        <Animated.View
                            key={item.id}
                            style={[getCardStyle(), styles.cardStyle]}
                            {...panResponder.panHandlers}
                        >
                            {renderCardContent(item)}
                        </Animated.View>
                    );
                }

                // Background cards (simplified)
                return (
                    <View key={item.id} style={[styles.cardStyle, { zIndex: -i, top: (i - currentIndex) * 10 }]}>
                        {renderCardContent(item, true)}
                    </View>
                );
            })
            .reverse();
    };

    const renderCardContent = (song: Song, blurred = false) => (
        <View style={[styles.card, { borderColor: theme.colors.border }]}>
            <Image source={{ uri: song.coverUrl }} style={styles.coverImage} blurRadius={blurred ? 10 : 0} />
            <View style={styles.textContainer}>
                <Text style={styles.title}>{song.title}</Text>
                <Text style={styles.artist}>{song.artist}</Text>
                <View style={styles.genreTag}>
                    <Text style={styles.genreText}>{song.genre}</Text>
                </View>
            </View>

            {!blurred && (
                <Pressable onPress={togglePlay} style={styles.playButton}>
                    {isPlaying ? (
                        <Pause size={24} color="white" fill="white" />
                    ) : (
                        <Play size={24} color="white" fill="white" />
                    )}
                </Pressable>
            )}

            {/* Swipe Indicators */}
            <Animated.View
                style={[
                    styles.actionTag,
                    styles.likeTag,
                    { opacity: position.x.interpolate({ inputRange: [0, 100], outputRange: [0, 1], extrapolate: 'clamp' }) }
                ]}
            >
                <Text style={styles.actionText}>STABIL</Text>
            </Animated.View>
            <Animated.View
                style={[
                    styles.actionTag,
                    styles.nopeTag,
                    { opacity: position.x.interpolate({ inputRange: [-100, 0], outputRange: [1, 0], extrapolate: 'clamp' }) }
                ]}
            >
                <Text style={styles.actionText}>NAH</Text>
            </Animated.View>
        </View>
    );

    return (
        <View style={[styles.container, { paddingTop: insets.top + 20 }]}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Fynix Music</Text>
                <Text style={styles.headerSubtitle}>Basierend auf deinem Style</Text>
            </View>

            <View style={styles.deck}>
                {renderCards()}
            </View>

            <View style={styles.bottomButtons}>
                <Pressable onPress={() => forceSwipe('left')} style={[styles.roundBtn, styles.nopeBtn]}>
                    <X size={32} color="#FF4B4B" />
                </Pressable>
                <Pressable onPress={() => forceSwipe('right')} style={[styles.roundBtn, styles.likeBtn]}>
                    <Heart size={32} color="#4ADE80" fill="#4ADE80" />
                </Pressable>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'black',
    },
    header: {
        paddingHorizontal: 20,
        marginBottom: 20,
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        color: 'white',
        fontFamily: THEME.fonts.display,
    },
    headerSubtitle: {
        fontSize: 14,
        color: THEME.colors.mutedForeground,
    },
    deck: {
        flex: 1,
        alignItems: 'center',
        marginHorizontal: 10,
    },
    cardStyle: {
        position: 'absolute',
        width: SCREEN_WIDTH - 40,
        height: SCREEN_HEIGHT * 0.55,
    },
    card: {
        flex: 1,
        backgroundColor: THEME.colors.card,
        borderRadius: 24,
        borderWidth: 1,
        overflow: 'hidden',
        ...THEME.glow,
    },
    coverImage: {
        flex: 3,
        width: '100%',
        resizeMode: 'cover',
    },
    textContainer: {
        flex: 1,
        padding: 20,
        justifyContent: 'center',
    },
    title: {
        fontSize: 22,
        fontWeight: 'bold',
        color: 'white',
    },
    artist: {
        fontSize: 16,
        color: THEME.colors.mutedForeground,
        marginTop: 4,
    },
    genreTag: {
        alignSelf: 'flex-start',
        backgroundColor: 'rgba(255,255,255,0.1)',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 10,
        marginTop: 10,
    },
    genreText: {
        color: 'white',
        fontSize: 12,
        fontWeight: '600',
    },
    playButton: {
        position: 'absolute',
        right: 20,
        bottom: 20,
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.2)',
    },
    bottomButtons: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 30,
        paddingBottom: 40,
        paddingTop: 20,
    },
    roundBtn: {
        width: 70,
        height: 70,
        borderRadius: 35,
        backgroundColor: THEME.colors.card,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: THEME.colors.border,
        ...THEME.glow,
    },
    likeBtn: {
        borderColor: '#4ADE80',
    },
    nopeBtn: {
        borderColor: '#FF4B4B',
    },
    actionTag: {
        position: 'absolute',
        top: 40,
        borderWidth: 4,
        paddingHorizontal: 15,
        paddingVertical: 5,
        borderRadius: 10,
    },
    likeTag: {
        left: 30,
        borderColor: '#4ADE80',
        transform: [{ rotate: '-15deg' }],
    },
    nopeTag: {
        right: 30,
        borderColor: '#FF4B4B',
        transform: [{ rotate: '15deg' }],
    },
    actionText: {
        fontSize: 32,
        fontWeight: 'bold',
        color: 'white',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 40,
    },
    emptyTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: 'white',
        marginTop: 20,
    },
    emptySubtitle: {
        fontSize: 16,
        color: THEME.colors.mutedForeground,
        textAlign: 'center',
        marginTop: 10,
    },
    resetBtn: {
        marginTop: 30,
        paddingHorizontal: 30,
        paddingVertical: 15,
        borderRadius: 25,
    },
    resetBtnText: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 16,
    },
});
