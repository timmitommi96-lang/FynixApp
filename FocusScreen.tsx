import React, { useState, useEffect, useCallback, useRef } from 'react';
import { View, Text, StyleSheet, Pressable, Dimensions, Image, Animated } from 'react-native';
import { useApp } from './AppContext';
import { THEME } from './theme';
import { ChevronLeft, Play, Pause, RotateCcw, Zap, Shield, Trophy } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MASCOT } from './assets';

const { width } = Dimensions.get('window');
const CIRCLE_SIZE = width * 0.7;

export default function FocusScreen() {
    const { setScreen, theme, addFocusXP, getFocusRank } = useApp();
    const insets = useSafeAreaInsets();

    // Settings
    const [targetMinutes, setTargetMinutes] = useState(30);
    const [timeLeft, setTimeLeft] = useState(30 * 60);
    const [isActive, setIsActive] = useState(false);
    const [isOvertime, setIsOvertime] = useState(false);
    const [overtimeSeconds, setOvertimeSeconds] = useState(0);

    const timerRef = useRef<NodeJS.Timeout | null>(null);
    const overtimeRef = useRef<NodeJS.Timeout | null>(null);

    const rank = getFocusRank();

    // Animations
    const pulseAnim = useRef(new Animated.Value(1)).current;

    const startTimer = useCallback(() => {
        setIsActive(true);
    }, []);

    const pauseTimer = useCallback(() => {
        setIsActive(false);
        if (timerRef.current) clearInterval(timerRef.current);
    }, []);

    const resetTimer = useCallback(() => {
        setIsActive(false);
        setIsOvertime(false);
        setOvertimeSeconds(0);
        setTimeLeft(targetMinutes * 60);
        if (timerRef.current) clearInterval(timerRef.current);
        if (overtimeRef.current) clearInterval(overtimeRef.current);
    }, [targetMinutes]);

    useEffect(() => {
        if (isActive && timeLeft > 0) {
            timerRef.current = setInterval(() => {
                setTimeLeft(prev => {
                    if (prev <= 1) {
                        clearInterval(timerRef.current!);
                        setIsOvertime(true);
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        } else if (!isActive && timerRef.current) {
            clearInterval(timerRef.current);
        }
        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, [isActive, timeLeft]);

    // Overtime / Reward Logic
    useEffect(() => {
        if (isOvertime) {
            overtimeRef.current = setInterval(() => {
                setOvertimeSeconds(prev => {
                    const next = prev + 1;
                    // Every 5 minutes (300 seconds), grant XP
                    if (next > 0 && next % 300 === 0) {
                        addFocusXP(20);
                    }
                    return next;
                });
            }, 1000);
        } else if (overtimeRef.current) {
            clearInterval(overtimeRef.current);
        }
        return () => {
            if (overtimeRef.current) clearInterval(overtimeRef.current);
        };
    }, [isOvertime, addFocusXP]);

    // Pulse animation for overtime
    useEffect(() => {
        if (isOvertime) {
            Animated.loop(
                Animated.sequence([
                    Animated.timing(pulseAnim, { toValue: 1.1, duration: 1000, useNativeDriver: true }),
                    Animated.timing(pulseAnim, { toValue: 1, duration: 1000, useNativeDriver: true }),
                ])
            ).start();
        } else {
            pulseAnim.setValue(1);
        }
    }, [isOvertime]);

    const formatTime = (seconds: number) => {
        const m = Math.floor(Math.abs(seconds) / 60);
        const s = Math.abs(seconds) % 60;
        return `${m}:${s < 10 ? '0' : ''}${s}`;
    };

    const progress = timeLeft / (targetMinutes * 60);

    return (
        <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
            {/* Header */}
            <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
                <Pressable onPress={() => setScreen('home')} style={styles.backBtn}>
                    <ChevronLeft color={theme.colors.foreground} size={28} />
                </Pressable>
                <Text style={styles.headerTitle}>Konzentriertes Lernen</Text>
                <View style={{ width: 40 }} />
            </View>

            <View style={styles.content}>
                {/* Focus Rank Badge */}
                <View style={[styles.rankBadge, { backgroundColor: theme.colors.glow, borderColor: theme.colors.glowStrong }]}>
                    <Shield size={16} color={theme.colors.primary} />
                    <Text style={[styles.rankText, { color: theme.colors.primary }]}>Focus-Rang: {rank.title}</Text>
                </View>

                {/* Timer Circle */}
                <View style={styles.timerContainer}>
                    <View style={[styles.timerCircle, { borderColor: theme.colors.cardBorder }]}>
                        {/* Simple Progress Ring simulation */}
                        <View style={[styles.progressRing, {
                            borderColor: isOvertime ? theme.colors.gold : theme.colors.primary,
                            borderWidth: 8,
                            transform: [{ rotate: '-90deg' }],
                            // In a real app we'd use SVG, but for simplicity let's use a themed view
                        }]} />

                        <Animated.View style={{ transform: [{ scale: pulseAnim }], alignItems: 'center' }}>
                            <Text style={[styles.timerText, { color: isOvertime ? theme.colors.gold : theme.colors.foreground }]}>
                                {isOvertime ? `+${formatTime(overtimeSeconds)}` : formatTime(timeLeft)}
                            </Text>
                            <Text style={styles.timerSub}>
                                {isOvertime ? 'XP Modus: Aktiv' : 'Fokus Zeit'}
                            </Text>
                        </Animated.View>
                    </View>
                </View>

                {/* Reward Info */}
                {isOvertime && (
                    <View style={[styles.rewardInfo, { backgroundColor: theme.colors.goldSoft }]}>
                        <Zap size={16} color={theme.colors.gold} />
                        <Text style={[styles.rewardText, { color: theme.colors.gold }]}>
                            Du sammelst alle 5 Min. XP!
                        </Text>
                    </View>
                )}

                {/* Mascot */}
                <View style={styles.mascotBox}>
                    <Image source={{ uri: MASCOT.thinking }} style={styles.mascot} />
                    <View style={[styles.speechBubble, { backgroundColor: theme.colors.card, borderColor: theme.colors.cardBorder }]}>
                        <Text style={[styles.speechText, { color: theme.colors.foreground }]}>
                            {isActive
                                ? 'Bleib dran, Bro! Keine Ablenkung.'
                                : isOvertime
                                    ? 'Krass! Jede Sekunde macht dich mächtiger.'
                                    : 'Bereit zum Rasieren? Setz dein Ziel!'}
                        </Text>
                    </View>
                </View>

                {/* Controls */}
                <View style={styles.controls}>
                    {!isActive && timeLeft > 0 && !isOvertime && (
                        <View style={styles.timeSelection}>
                            {[15, 30, 45, 60].map(m => (
                                <Pressable
                                    key={m}
                                    onPress={() => {
                                        setTargetMinutes(m);
                                        setTimeLeft(m * 60);
                                    }}
                                    style={[
                                        styles.timeBtn,
                                        { backgroundColor: targetMinutes === m ? theme.colors.primary : theme.colors.card }
                                    ]}
                                >
                                    <Text style={[styles.timeBtnText, { color: targetMinutes === m ? 'white' : theme.colors.mutedForeground }]}>
                                        {m}m
                                    </Text>
                                </Pressable>
                            ))}
                        </View>
                    )}

                    <View style={styles.mainControls}>
                        <Pressable onPress={resetTimer} style={[styles.iconBtn, { backgroundColor: theme.colors.card }]}>
                            <RotateCcw size={24} color={theme.colors.foreground} />
                        </Pressable>

                        <Pressable
                            onPress={isActive ? pauseTimer : startTimer}
                            style={[styles.playBtn, { backgroundColor: theme.colors.primary }]}
                        >
                            {isActive ? <Pause size={32} color="white" /> : <Play size={32} color="white" fill="white" />}
                        </Pressable>

                        <View style={{ width: 48 }} />
                    </View>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
    },
    backBtn: {
        padding: 8,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        fontFamily: THEME.fonts.display,
    },
    content: {
        flex: 1,
        alignItems: 'center',
        paddingTop: 40,
    },
    rankBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
        gap: 8,
        marginBottom: 40,
    },
    rankText: {
        fontSize: 14,
        fontWeight: 'bold',
        textTransform: 'uppercase',
    },
    timerContainer: {
        width: CIRCLE_SIZE,
        height: CIRCLE_SIZE,
        justifyContent: 'center',
        alignItems: 'center',
    },
    timerCircle: {
        width: '100%',
        height: '100%',
        borderRadius: CIRCLE_SIZE / 2,
        borderWidth: 4,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.02)',
    },
    progressRing: {
        position: 'absolute',
        width: '100%',
        height: '100%',
        borderRadius: CIRCLE_SIZE / 2,
    },
    timerText: {
        fontSize: 64,
        fontWeight: 'bold',
        fontFamily: THEME.fonts.display,
    },
    timerSub: {
        fontSize: 14,
        color: '#9b8ec4',
        marginTop: -4,
    },
    rewardInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginTop: 20,
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 12,
    },
    rewardText: {
        fontSize: 14,
        fontWeight: 'bold',
    },
    mascotBox: {
        marginTop: 60,
        alignItems: 'center',
        width: '80%',
    },
    mascot: {
        width: 100,
        height: 100,
        resizeMode: 'contain',
        zIndex: 1,
    },
    speechBubble: {
        marginTop: -10,
        padding: 16,
        borderRadius: 16,
        borderWidth: 1,
        width: '100%',
    },
    speechText: {
        fontSize: 14,
        textAlign: 'center',
        fontWeight: '500',
        fontStyle: 'italic',
    },
    controls: {
        position: 'absolute',
        bottom: 60,
        width: '100%',
        alignItems: 'center',
    },
    timeSelection: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 30,
    },
    timeBtn: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 12,
    },
    timeBtnText: {
        fontSize: 14,
        fontWeight: 'bold',
    },
    mainControls: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 40,
    },
    playBtn: {
        width: 80,
        height: 80,
        borderRadius: 40,
        justifyContent: 'center',
        alignItems: 'center',
        ...THEME.glow,
    },
    iconBtn: {
        width: 48,
        height: 48,
        borderRadius: 24,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
    },
});
