import React, { useState, useMemo } from 'react';
import { Text, View, StyleSheet, Pressable, ScrollView, TextInput, Image, ActivityIndicator } from 'react-native';
import { THEME } from './theme';
import { useApp } from './AppContext';
import { Music, PlayCircle, Search, Play, SearchIcon } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fetchSongsFromApi } from './services/musicApiService';
import { Song } from './services/musicData';
import PlayerModal from './components/PlayerModal';

export default function MusicScreen() {
    const { user, theme, setMusicModalVisible } = useApp();
    const insets = useSafeAreaInsets();

    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState<Song[]>([]);
    const [isSearching, setIsSearching] = useState(false);

    // Player Modal State
    const [playerVisible, setPlayerVisible] = useState(false);
    const [playerSongs, setPlayerSongs] = useState<Song[]>([]);
    const [playerInitialIndex, setPlayerInitialIndex] = useState(0);

    const likedSongs = user?.likedSongsMeta || [];

    const filteredLikedSongs = useMemo(() => {
        if (!searchQuery.trim()) return likedSongs;
        const q = searchQuery.toLowerCase();
        return likedSongs.filter((song: any) =>
            song.title.toLowerCase().includes(q) || song.artist.toLowerCase().includes(q)
        );
    }, [likedSongs, searchQuery]);

    const handleGlobalSearch = async () => {
        if (!searchQuery.trim()) {
            setSearchResults([]);
            return;
        }
        setIsSearching(true);
        const res = await fetchSongsFromApi({ artist: searchQuery, limit: 10 });
        setSearchResults(res);
        setIsSearching(false);
    };

    const openPlayer = (contextSongs: Song[], index: number) => {
        setPlayerSongs(contextSongs);
        setPlayerInitialIndex(index);
        setPlayerVisible(true);
    };

    return (
        <View style={styles.container}>
            <View style={[styles.ambientGlow, { backgroundColor: theme.colors.glow }]} />

            {/* Header */}
            <View style={[styles.header, { paddingTop: insets.top + 20 }]}>
                <View>
                    <Text style={styles.headerTitle}>Dein Musik Hub</Text>
                    <Text style={styles.headerSubtitle}>Entdecke, was zu dir passt</Text>
                </View>
                <Pressable
                    style={[styles.headerCta, { backgroundColor: theme.colors.primary }]}
                    onPress={() => setMusicModalVisible(true)}
                >
                    <Music size={18} color="#fff" />
                    <Text style={styles.ctaText}>Music Swipe</Text>
                </Pressable>
            </View>

            <ScrollView
                style={styles.content}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* Search / Filter Bar */}
                <View style={styles.searchBar}>
                    <Search size={20} color={THEME.colors.mutedForeground} />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Songs oder Künstler suchen..."
                        placeholderTextColor={THEME.colors.mutedForeground}
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                        onSubmitEditing={handleGlobalSearch}
                        returnKeyType="search"
                    />
                    {isSearching ? (
                        <ActivityIndicator size="small" color={theme.colors.primary} />
                    ) : (
                        <Pressable onPress={handleGlobalSearch} style={{ padding: 4 }}>
                            <Text style={{ color: theme.colors.primary, fontWeight: 'bold' }}>Suchen</Text>
                        </Pressable>
                    )}
                </View>

                {searchResults.length > 0 && (
                    <View style={{ marginBottom: 30 }}>
                        <Text style={styles.sectionTitle}>Suchergebnisse</Text>
                        <View style={styles.songList}>
                            {searchResults.map((song: any, idx: number) => (
                                <Pressable
                                    key={song.id || `search-${idx}`}
                                    style={[styles.songItem, { borderColor: THEME.colors.cardBorder }]}
                                    onPress={() => openPlayer(searchResults, idx)}
                                >
                                    <Image source={{ uri: song.coverUrl }} style={styles.songCover} />
                                    <View style={styles.songInfo}>
                                        <Text style={styles.songTitle} numberOfLines={1}>{song.title}</Text>
                                        <Text style={styles.songArtist} numberOfLines={1}>{song.artist}</Text>
                                    </View>
                                    <Play size={20} color={theme.colors.primary} />
                                </Pressable>
                            ))}
                        </View>
                    </View>
                )}

                {/* Main Feature Card */}
                <Pressable
                    style={[styles.featureCard]}
                    onPress={() => setMusicModalVisible(true)}
                >
                    <View style={styles.featureGradient} />
                    <View style={styles.featureContent}>
                        <View>
                            <Text style={styles.featureTitle}>Vibe Check</Text>
                            <Text style={styles.featureSub}>Finde neue Songs basierend auf deinem Geschmack.</Text>
                        </View>
                        <PlayCircle size={48} color={theme.colors.primary} />
                    </View>
                </Pressable>

                {/* Playlists */}
                <Text style={styles.sectionTitle}>Liked Songs ({filteredLikedSongs.length})</Text>
                {filteredLikedSongs.length === 0 ? (
                    <Text style={styles.emptyText}>Noch keine Songs in dieser Playlist. Swipe nach rechts, um Songs hinzuzufügen!</Text>
                ) : (
                    <View style={styles.songList}>
                        {filteredLikedSongs.map((song: any, idx: number) => (
                            <Pressable
                                key={song.id || idx}
                                style={[styles.songItem, { borderColor: THEME.colors.cardBorder }]}
                                onPress={() => openPlayer(filteredLikedSongs, idx)}
                            >
                                <Image source={{ uri: song.coverUrl }} style={styles.songCover} />
                                <View style={styles.songInfo}>
                                    <Text style={styles.songTitle} numberOfLines={1}>{song.title}</Text>
                                    <Text style={styles.songArtist} numberOfLines={1}>{song.artist}</Text>
                                </View>
                                <Play
                                    size={20}
                                    color={theme.colors.primary}
                                />
                            </Pressable>
                        ))}
                    </View>
                )}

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
        top: -150,
        right: -100,
        width: 350,
        height: 350,
        borderRadius: 175,
        opacity: 0.25,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        marginBottom: 20,
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        color: THEME.colors.foreground,
        fontFamily: THEME.fonts.display,
    },
    headerSubtitle: {
        fontSize: 14,
        color: THEME.colors.mutedForeground,
        marginTop: 4,
    },
    headerCta: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
        elevation: 6,
    },
    ctaText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 14,
        fontFamily: THEME.fonts.sans,
    },
    content: {
        flex: 1,
    },
    scrollContent: {
        paddingHorizontal: 20,
        paddingBottom: 100,
    },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: THEME.colors.card,
        borderWidth: 1,
        borderColor: THEME.colors.cardBorder,
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderRadius: 16,
        marginBottom: 24,
        gap: 12,
    },
    searchInput: {
        flex: 1,
        color: THEME.colors.foreground,
        fontSize: 15,
        fontFamily: THEME.fonts.sans,
    },
    featureCard: {
        height: 180,
        borderRadius: 24,
        backgroundColor: THEME.colors.card,
        borderWidth: 1,
        borderColor: THEME.colors.cardBorder,
        overflow: 'hidden',
        marginBottom: 30,
    },
    featureGradient: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(255,255,255,0.02)',
    },
    featureContent: {
        flex: 1,
        padding: 24,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    featureTitle: {
        fontSize: 26,
        fontWeight: 'bold',
        color: THEME.colors.foreground,
        fontFamily: THEME.fonts.display,
        marginBottom: 8,
    },
    featureSub: {
        fontSize: 14,
        color: THEME.colors.mutedForeground,
        maxWidth: 200,
        lineHeight: 20,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: THEME.colors.foreground,
        fontFamily: THEME.fonts.display,
        marginBottom: 16,
    },
    emptyText: {
        color: THEME.colors.mutedForeground,
        fontSize: 14,
        fontFamily: THEME.fonts.sans,
        lineHeight: 20,
        fontStyle: 'italic',
    },
    songList: {
        flexDirection: 'column',
        gap: 12,
    },
    songItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: THEME.colors.card,
        padding: 12,
        borderRadius: 16,
        borderWidth: 1,
        gap: 12,
    },
    songCover: {
        width: 48,
        height: 48,
        borderRadius: 8,
        backgroundColor: '#333',
    },
    songInfo: {
        flex: 1,
        justifyContent: 'center',
    },
    songTitle: {
        fontSize: 15,
        fontWeight: 'bold',
        color: THEME.colors.foreground,
        fontFamily: THEME.fonts.sans,
        marginBottom: 2,
    },
    songArtist: {
        fontSize: 13,
        color: THEME.colors.mutedForeground,
        fontFamily: THEME.fonts.sans,
    },
});
