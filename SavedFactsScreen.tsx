import { View, Text, Pressable, StyleSheet, ScrollView, Dimensions } from 'react-native';
import { useApp } from './AppContext';
import { ArrowLeft, Trash2, Bookmark, ChevronRight } from 'lucide-react-native';
import Toast from 'react-native-toast-message';
import { THEME } from './theme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function SavedFactsScreen() {
    const { setScreen, savedFacts, removeSavedFact } = useApp();
    const insets = useSafeAreaInsets();

    return (
        <View style={styles.container}>
            <View style={styles.ambientGlow} />

            {/* Header */}
            <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
                <Pressable onPress={() => setScreen('profile')} style={styles.backButton}>
                    <ArrowLeft size={18} color={THEME.colors.foreground} />
                </Pressable>
                <Text style={styles.headerTitle}>Archiv der Weisen</Text>
                <View style={styles.iconBox}>
                    <Bookmark size={16} color={THEME.colors.primary} />
                </View>
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                {savedFacts.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <View style={styles.emptyIconBox}>
                            <Bookmark size={40} color={THEME.colors.primary} opacity={0.3} />
                        </View>
                        <Text style={styles.emptyTitle}>Das Archiv ist leer</Text>
                        <Text style={styles.emptySubtitle}>Noch wurden keine Geheimnisse in diesem Band festgehalten.</Text>
                        <Pressable
                            onPress={() => setScreen('feed')}
                            style={styles.feedBtn}
                        >
                            <Text style={styles.feedBtnText}>Wissen sammeln</Text>
                            <ChevronRight size={18} color="white" />
                        </Pressable>
                    </View>
                ) : (
                    <View style={styles.list}>
                        <Text style={styles.sectionLabel}>Gesammelte Pergamente ({savedFacts.length})</Text>
                        {savedFacts.map((fact) => (
                            <View key={fact.id} style={styles.card}>
                                <View style={styles.cardHeader}>
                                    <View style={styles.categoryBadge}>
                                        <Text style={styles.categoryText}>{fact.category}</Text>
                                    </View>
                                    <Pressable
                                        onPress={() => {
                                            removeSavedFact(fact.id);
                                            Toast.show({ type: 'info', text1: 'Pergament entfernt' });
                                        }}
                                        style={styles.deleteBtn}
                                    >
                                        <Trash2 size={16} color="rgba(255,255,255,0.1)" />
                                    </Pressable>
                                </View>
                                <Text style={styles.cardTitle}>{fact.title}</Text>
                                <View style={styles.cardDivider} />
                                <Text style={styles.cardContent}>{fact.content}</Text>
                            </View>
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
        top: -50,
        right: -50,
        width: SCREEN_WIDTH * 0.8,
        height: SCREEN_WIDTH * 0.8,
        borderRadius: SCREEN_WIDTH * 0.4,
        backgroundColor: 'rgba(139, 92, 246, 0.03)',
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
    iconBox: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: THEME.colors.card,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: THEME.colors.cardBorder,
    },
    scrollContent: {
        padding: 20,
        paddingBottom: 100,
        flexGrow: 1,
    },
    emptyContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 80,
    },
    emptyIconBox: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: 'rgba(139, 92, 246, 0.05)',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 24,
        borderWidth: 1,
        borderColor: 'rgba(139, 92, 246, 0.1)',
    },
    emptyTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: THEME.colors.foreground,
        fontFamily: THEME.fonts.display,
        textAlign: 'center',
        marginBottom: 12,
    },
    emptySubtitle: {
        fontSize: 15,
        color: THEME.colors.mutedForeground,
        textAlign: 'center',
        marginBottom: 32,
        lineHeight: 22,
        paddingHorizontal: 20,
    },
    feedBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingHorizontal: 28,
        paddingVertical: 14,
        backgroundColor: THEME.colors.primary,
        borderRadius: 25,
        ...THEME.glow,
    },
    feedBtnText: {
        color: 'white',
        fontSize: 16,
        fontWeight: 'bold',
        fontFamily: THEME.fonts.display,
    },
    sectionLabel: {
        fontSize: 12,
        fontWeight: 'bold',
        color: THEME.colors.mutedForeground,
        textTransform: 'uppercase',
        letterSpacing: 1.5,
        marginBottom: 20,
        marginLeft: 4,
        fontFamily: THEME.fonts.display,
    },
    list: {
        gap: 20,
    },
    card: {
        backgroundColor: THEME.colors.card,
        borderRadius: THEME.radius.xxl,
        padding: 24,
        borderWidth: 1,
        borderColor: THEME.colors.cardBorder,
        ...THEME.glow,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    categoryBadge: {
        backgroundColor: 'rgba(139, 92, 246, 0.1)',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: 'rgba(139, 92, 246, 0.2)',
    },
    categoryText: {
        color: THEME.colors.primary,
        fontSize: 11,
        fontWeight: 'bold',
        textTransform: 'uppercase',
    },
    deleteBtn: {
        padding: 4,
    },
    cardTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: THEME.colors.foreground,
        fontFamily: THEME.fonts.display,
        marginBottom: 12,
        lineHeight: 24,
    },
    cardDivider: {
        height: 1,
        backgroundColor: 'rgba(255,255,255,0.05)',
        marginBottom: 12,
    },
    cardContent: {
        fontSize: 15,
        color: THEME.colors.mutedForeground,
        lineHeight: 22,
        opacity: 0.9,
    },
});
