import { useMemo, useState } from 'react';
import { View, Text, ScrollView, Pressable, TextInput, StyleSheet, Image, ActivityIndicator, Dimensions, Modal, ImageBackground } from 'react-native';
import { useApp } from './AppContext';
import { MASCOT } from './assets';
import { Plus, Search, Book, Trash2, X, Check, ArrowLeft, Languages, ChevronRight } from 'lucide-react-native';
import Toast from 'react-native-toast-message';
import { THEME } from './theme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

type QuizMode = 'multiple' | 'write' | 'flashcard';

interface QuizItem {
    question: string;
    answer: string;
    options?: string[];
}

export default function VocabScreen() {
    const { vocabLists, addVocabList, removeVocabList, setScreen, user, addXP } = useApp();
    const [search, setSearch] = useState('');
    const [showAdd, setShowAdd] = useState(false);
    const insets = useSafeAreaInsets();

    // Create List State
    const [newListTitle, setNewListTitle] = useState('');
    const [sourceLang, setSourceLang] = useState('Deutsch');
    const [targetLang, setTargetLang] = useState('Englisch');

    // Quiz State
    const [activeList, setActiveList] = useState<any>(null);
    const [quizItems, setQuizItems] = useState<QuizItem[]>([]);
    const [currentIdx, setCurrentIdx] = useState(0);
    const [quizScore, setQuizScore] = useState(0);
    const [showQuiz, setShowQuiz] = useState(false);
    const [isFinished, setIsFinished] = useState(false);
    const [selectedOption, setSelectedOption] = useState<string | null>(null);
    const [isCorrect, setIsCorrect] = useState<boolean | null>(null);

    const filteredLists = vocabLists.filter(l =>
        l.title.toLowerCase().includes(search.toLowerCase()) ||
        l.sourceLang.toLowerCase().includes(search.toLowerCase()) ||
        l.targetLang.toLowerCase().includes(search.toLowerCase())
    );

    const handleCreateList = () => {
        if (!newListTitle.trim()) return;
        addVocabList({
            title: newListTitle,
            sourceLang,
            targetLang,
            entries: [],
        });
        setNewListTitle('');
        setShowAdd(false);
        Toast.show({ type: 'success', text1: 'Sammelband erstellt! 📚' });
    };

    const startQuiz = (list: any) => {
        if (list.entries.length < 2) {
            Toast.show({ type: 'error', text1: 'Mindestens 2 Vokabeln nötig!' });
            return;
        }
        const items = list.entries.map((e: any) => {
            const options = [e.translation];
            while (options.length < 4 && list.entries.length >= 4) {
                const random = list.entries[Math.floor(Math.random() * list.entries.length)].translation;
                if (!options.includes(random)) options.push(random);
            }
            return {
                question: e.term,
                answer: e.translation,
                options: options.sort(() => Math.random() - 0.5),
            };
        });

        setQuizItems(items.sort(() => Math.random() - 0.5));
        setActiveList(list);
        setCurrentIdx(0);
        setQuizScore(0);
        setShowQuiz(true);
        setIsFinished(false);
        setSelectedOption(null);
        setIsCorrect(null);
    };

    const handleAnswer = (option: string) => {
        if (selectedOption) return;
        setSelectedOption(option);
        const correct = option === quizItems[currentIdx].answer;
        setIsCorrect(correct);
        if (correct) {
            setQuizScore(s => s + 1);
            addXP(10);
        }
    };

    const nextQuestion = () => {
        if (currentIdx < quizItems.length - 1) {
            setCurrentIdx(i => i + 1);
            setSelectedOption(null);
            setIsCorrect(null);
        } else {
            setIsFinished(true);
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.ambientGlow} />

            {/* Header */}
            <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
                <Pressable onPress={() => setScreen('home')} style={styles.backButton}>
                    <ArrowLeft size={18} color={THEME.colors.foreground} />
                </Pressable>
                <Text style={styles.headerTitle}>Bibliothek</Text>
                <Pressable onPress={() => setShowAdd(true)} style={styles.addButton}>
                    <Plus size={20} color="white" />
                </Pressable>
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                {/* Search */}
                <View style={styles.searchContainer}>
                    <Search size={18} color={THEME.colors.mutedForeground} />
                    <TextInput
                        placeholder="Sammelbände durchsuchen..."
                        placeholderTextColor={THEME.colors.mutedForeground}
                        value={search}
                        onChangeText={setSearch}
                        style={styles.searchInput}
                    />
                </View>

                {/* List Grid */}
                <View style={styles.listGrid}>
                    {filteredLists.length === 0 ? (
                        <View style={styles.emptyState}>
                            <Book size={48} color="rgba(255,255,255,0.05)" />
                            <Text style={styles.emptyText}>Keine Bücher gefunden...</Text>
                        </View>
                    ) : (
                        filteredLists.map((list) => (
                            <Pressable key={list.id} onPress={() => startQuiz(list)} style={styles.listCard}>
                                <View style={styles.listIconBox}>
                                    <Book size={22} color={THEME.colors.primary} />
                                </View>
                                <Text style={styles.listTitle} numberOfLines={1}>{list.title}</Text>
                                <Text style={styles.listCount}>{list.entries.length} Pergamente</Text>
                                <View style={styles.langRow}>
                                    <Text style={styles.langTag}>{list.sourceLang.slice(0, 2).toUpperCase()}</Text>
                                    <ChevronRight size={10} color={THEME.colors.mutedForeground} />
                                    <Text style={styles.langTag}>{list.targetLang.slice(0, 2).toUpperCase()}</Text>
                                </View>
                                <Pressable onPress={() => removeVocabList(list.id)} style={styles.deleteBtn}>
                                    <Trash2 size={12} color="rgba(255,255,255,0.1)" />
                                </Pressable>
                            </Pressable>
                        ))
                    )}
                </View>
            </ScrollView>

            {/* Quiz Modal */}
            <Modal visible={showQuiz} animationType="fade" transparent>
                <View style={styles.quizOverlay}>
                    <View style={styles.quizContent}>
                        <View style={styles.quizHeader}>
                            <Text style={styles.quizTitle}>{activeList?.title}</Text>
                            <Pressable onPress={() => setShowQuiz(false)} style={styles.closeBtn}>
                                <X size={20} color={THEME.colors.foreground} />
                            </Pressable>
                        </View>

                        {!isFinished ? (
                            <ScrollView contentContainerStyle={styles.quizBody} showsVerticalScrollIndicator={false}>
                                <View style={styles.quizProgress}>
                                    <View style={styles.progressLabels}>
                                        <Text style={styles.progressText}>Frage {currentIdx + 1} von {quizItems.length}</Text>
                                        <Text style={styles.progressText}>{Math.round(((currentIdx + 1) / quizItems.length) * 100)}%</Text>
                                    </View>
                                    <View style={styles.progressBar}>
                                        <View style={[styles.progressFill, { width: `${((currentIdx + 1) / quizItems.length) * 100}%` }]} />
                                    </View>
                                </View>

                                <View style={styles.questionCard}>
                                    <Text style={styles.questionLabel}>Wie lautet die Übersetzung?</Text>
                                    <Text style={styles.questionText}>{quizItems[currentIdx]?.question}</Text>
                                </View>

                                <View style={styles.optionsList}>
                                    {quizItems[currentIdx]?.options?.map((opt, i) => {
                                        const isSelected = selectedOption === opt;
                                        const isRight = opt === quizItems[currentIdx].answer;
                                        const showFeedback = selectedOption !== null;

                                        return (
                                            <Pressable
                                                key={i}
                                                onPress={() => handleAnswer(opt)}
                                                style={[
                                                    styles.optionItem,
                                                    showFeedback && isRight && styles.optionRight,
                                                    showFeedback && isSelected && !isRight && styles.optionWrong,
                                                    showFeedback && !isSelected && !isRight && { opacity: 0.5 }
                                                ]}
                                            >
                                                <Text style={styles.optionText}>{opt}</Text>
                                                {showFeedback && isRight && <Check size={18} color="#22c55e" />}
                                                {showFeedback && isSelected && !isRight && <X size={18} color="#ef4444" />}
                                            </Pressable>
                                        );
                                    })}
                                </View>

                                {selectedOption && (
                                    <Pressable onPress={nextQuestion} style={styles.nextQuestionBtn}>
                                        <Text style={styles.nextQuestionText}>
                                            {currentIdx < quizItems.length - 1 ? 'Nächstes Pergament' : 'Prüfung beenden'}
                                        </Text>
                                        <ChevronRight size={18} color="white" />
                                    </Pressable>
                                )}
                            </ScrollView>
                        ) : (
                            <View style={styles.finishContainer}>
                                <Image source={{ uri: MASCOT.happy }} style={styles.finishMascot} />
                                <Text style={styles.finishTitle}>Prüfung bestanden!</Text>
                                <Text style={styles.finishDesc}>Du hast {quizScore} von {quizItems.length} Siegeln gesammelt.</Text>

                                <View style={styles.scoreCard}>
                                    <Text style={styles.scorePercent}>{Math.round((quizScore / quizItems.length) * 100)}%</Text>
                                    <Text style={styles.scoreLabel}>Erfolg</Text>
                                </View>

                                <Pressable onPress={() => setShowQuiz(false)} style={styles.doneBtn}>
                                    <Text style={styles.doneBtnText}>Zurück zur Bibliothek</Text>
                                </Pressable>
                            </View>
                        )}
                    </View>
                </View>
            </Modal>

            {/* Add List Modal */}
            <Modal visible={showAdd} transparent animationType="fade">
                <View style={styles.addModalOverlay}>
                    <View style={styles.addModalBox}>
                        <Text style={styles.addModalTitle}>Neuen Sammelband binden</Text>

                        <View style={styles.modalInputBox}>
                            <Text style={styles.modalInputLabel}>Titel des Bandes</Text>
                            <TextInput
                                placeholder="z.B. Lateinische Zaubersprüche"
                                placeholderTextColor={THEME.colors.mutedForeground}
                                value={newListTitle}
                                onChangeText={setNewListTitle}
                                style={styles.modalInput}
                            />
                        </View>

                        <View style={styles.langSelectorRow}>
                            <View style={[styles.modalInputBox, { flex: 1 }]}>
                                <Text style={styles.modalInputLabel}>Ursprung</Text>
                                <TextInput
                                    placeholder="DE"
                                    value={sourceLang}
                                    onChangeText={setSourceLang}
                                    style={styles.modalInput}
                                />
                            </View>
                            <View style={styles.langArrow}>
                                <Languages size={16} color={THEME.colors.mutedForeground} />
                            </View>
                            <View style={[styles.modalInputBox, { flex: 1 }]}>
                                <Text style={styles.modalInputLabel}>Ziel</Text>
                                <TextInput
                                    placeholder="EN"
                                    value={targetLang}
                                    onChangeText={setTargetLang}
                                    style={styles.modalInput}
                                />
                            </View>
                        </View>

                        <View style={styles.modalActions}>
                            <Pressable onPress={() => setShowAdd(false)} style={styles.cancelBtn}>
                                <Text style={styles.cancelBtnText}>Abbrechen</Text>
                            </Pressable>
                            <Pressable onPress={handleCreateList} style={styles.createBtn}>
                                <Text style={styles.createBtnText}>Binden</Text>
                            </Pressable>
                        </View>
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
        bottom: -100,
        left: -100,
        width: 300,
        height: 300,
        borderRadius: 150,
        backgroundColor: 'rgba(139, 92, 246, 0.05)',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingBottom: 16,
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
    addButton: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: THEME.colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
    },
    scrollContent: {
        padding: 20,
        paddingBottom: 100,
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: THEME.colors.card,
        borderRadius: THEME.radius.lg,
        paddingHorizontal: 16,
        height: 52,
        borderWidth: 1,
        borderColor: THEME.colors.cardBorder,
        marginBottom: 28,
    },
    searchInput: {
        flex: 1,
        marginLeft: 12,
        color: THEME.colors.foreground,
        fontSize: 15,
    },
    listGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 16,
    },
    listCard: {
        width: (SCREEN_WIDTH - 56) / 2,
        backgroundColor: THEME.colors.card,
        borderRadius: THEME.radius.xl,
        padding: 20,
        borderWidth: 1,
        borderColor: THEME.colors.cardBorder,
        ...THEME.glow,
    },
    listIconBox: {
        width: 48,
        height: 48,
        borderRadius: 16,
        backgroundColor: 'rgba(139, 92, 246, 0.1)',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
    },
    listTitle: {
        color: THEME.colors.foreground,
        fontSize: 15,
        fontWeight: 'bold',
        marginBottom: 4,
        fontFamily: THEME.fonts.display,
    },
    listCount: {
        color: THEME.colors.mutedForeground,
        fontSize: 12,
        marginBottom: 12,
    },
    langRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: 'rgba(255,255,255,0.03)',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
        alignSelf: 'flex-start',
    },
    langTag: {
        color: THEME.colors.mutedForeground,
        fontSize: 10,
        fontWeight: 'bold',
    },
    deleteBtn: {
        position: 'absolute',
        top: 10,
        right: 10,
        padding: 6,
    },
    emptyState: {
        width: '100%',
        paddingVertical: 60,
        alignItems: 'center',
        gap: 16,
    },
    emptyText: {
        color: THEME.colors.mutedForeground,
        fontSize: 14,
        fontStyle: 'italic',
    },
    quizOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.9)',
        justifyContent: 'flex-end',
    },
    quizContent: {
        backgroundColor: THEME.colors.background,
        borderTopLeftRadius: 32,
        borderTopRightRadius: 32,
        height: '92%',
        borderWidth: 1,
        borderColor: THEME.colors.cardBorder,
    },
    quizHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 24,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255,255,255,0.05)',
    },
    quizTitle: {
        color: THEME.colors.foreground,
        fontSize: 18,
        fontWeight: 'bold',
        fontFamily: THEME.fonts.display,
    },
    closeBtn: {
        width: 36,
        height: 36,
        borderRadius: 12,
        backgroundColor: THEME.colors.card,
        justifyContent: 'center',
        alignItems: 'center',
    },
    quizBody: {
        padding: 24,
    },
    quizProgress: {
        marginBottom: 32,
    },
    progressLabels: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 10,
    },
    progressText: {
        color: THEME.colors.mutedForeground,
        fontSize: 12,
        fontWeight: '600',
    },
    progressBar: {
        height: 6,
        backgroundColor: 'rgba(255,255,255,0.05)',
        borderRadius: 3,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        backgroundColor: THEME.colors.primary,
        borderRadius: 3,
    },
    questionCard: {
        backgroundColor: THEME.colors.card,
        borderRadius: THEME.radius.xl,
        padding: 32,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: THEME.colors.cardBorder,
        marginBottom: 32,
        ...THEME.glow,
    },
    questionLabel: {
        color: THEME.colors.mutedForeground,
        fontSize: 12,
        fontWeight: 'bold',
        textTransform: 'uppercase',
        letterSpacing: 1,
        marginBottom: 16,
    },
    questionText: {
        color: THEME.colors.foreground,
        fontSize: 36,
        fontWeight: 'bold',
        textAlign: 'center',
        fontFamily: THEME.fonts.display,
    },
    optionsList: {
        gap: 12,
    },
    optionItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 18,
        backgroundColor: THEME.colors.card,
        borderRadius: THEME.radius.lg,
        borderWidth: 1,
        borderColor: THEME.colors.cardBorder,
    },
    optionText: {
        color: THEME.colors.foreground,
        fontSize: 16,
        fontWeight: '600',
        flex: 1,
    },
    optionRight: {
        borderColor: '#22c55e',
        backgroundColor: 'rgba(34, 197, 94, 0.1)',
    },
    optionWrong: {
        borderColor: '#ef4444',
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
    },
    nextQuestionBtn: {
        marginTop: 32,
        height: 56,
        backgroundColor: THEME.colors.primary,
        borderRadius: 28,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 8,
        ...THEME.glow,
    },
    nextQuestionText: {
        color: 'white',
        fontSize: 16,
        fontWeight: 'bold',
        fontFamily: THEME.fonts.display,
    },
    finishContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 32,
    },
    finishMascot: {
        width: 140,
        height: 140,
        marginBottom: 24,
    },
    finishTitle: {
        color: THEME.colors.foreground,
        fontSize: 26,
        fontWeight: 'bold',
        fontFamily: THEME.fonts.display,
        textAlign: 'center',
    },
    finishDesc: {
        color: THEME.colors.mutedForeground,
        fontSize: 16,
        textAlign: 'center',
        marginTop: 8,
    },
    scoreCard: {
        marginTop: 32,
        marginBottom: 40,
        alignItems: 'center',
        backgroundColor: 'rgba(139, 92, 246, 0.1)',
        width: 120,
        height: 120,
        borderRadius: 60,
        justifyContent: 'center',
        borderWidth: 2,
        borderColor: THEME.colors.primary,
    },
    scorePercent: {
        color: THEME.colors.primary,
        fontSize: 28,
        fontWeight: 'bold',
        fontFamily: THEME.fonts.display,
    },
    scoreLabel: {
        color: THEME.colors.primary,
        fontSize: 12,
        fontWeight: 'bold',
        textTransform: 'uppercase',
    },
    doneBtn: {
        width: '100%',
        height: 60,
        backgroundColor: THEME.colors.card,
        borderRadius: 30,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: THEME.colors.cardBorder,
    },
    doneBtnText: {
        color: THEME.colors.foreground,
        fontSize: 16,
        fontWeight: 'bold',
    },
    addModalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.85)',
        justifyContent: 'center',
        padding: 24,
    },
    addModalBox: {
        backgroundColor: THEME.colors.card,
        borderRadius: 28,
        padding: 24,
        borderWidth: 1,
        borderColor: THEME.colors.cardBorder,
        ...THEME.glow,
    },
    addModalTitle: {
        color: THEME.colors.foreground,
        fontSize: 20,
        fontWeight: 'bold',
        fontFamily: THEME.fonts.display,
        marginBottom: 24,
        textAlign: 'center',
    },
    modalInputBox: {
        gap: 8,
        marginBottom: 16,
    },
    modalInputLabel: {
        color: THEME.colors.mutedForeground,
        fontSize: 11,
        fontWeight: 'bold',
        textTransform: 'uppercase',
        letterSpacing: 1,
        marginLeft: 4,
    },
    modalInput: {
        backgroundColor: THEME.colors.background,
        borderRadius: 14,
        padding: 16,
        color: THEME.colors.foreground,
        fontSize: 15,
        borderWidth: 1,
        borderColor: THEME.colors.cardBorder,
    },
    langSelectorRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 24,
    },
    langArrow: {
        paddingTop: 18,
    },
    modalActions: {
        flexDirection: 'row',
        gap: 12,
    },
    cancelBtn: {
        flex: 1,
        height: 52,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.03)',
    },
    cancelBtnText: {
        color: THEME.colors.mutedForeground,
        fontSize: 14,
        fontWeight: 'bold',
    },
    createBtn: {
        flex: 1,
        height: 52,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: THEME.colors.primary,
        ...THEME.glow,
    },
    createBtnText: {
        color: 'white',
        fontSize: 14,
        fontWeight: 'bold',
    },
});
