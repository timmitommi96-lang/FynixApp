import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Pressable, Image, ActivityIndicator, Dimensions } from 'react-native';
import { useApp } from './AppContext';
import { MASCOT } from './assets';
import { PhoneOff, Mic, MicOff, User, Sparkles, X } from 'lucide-react-native';
import { THEME } from './theme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function VoiceCallScreen() {
    const { setScreen } = useApp();
    const [muted, setMuted] = useState(false);
    const [callTime, setCallTime] = useState(0);
    const insets = useSafeAreaInsets();

    useEffect(() => {
        const timer = setInterval(() => setCallTime(v => v + 1), 1000);
        return () => clearInterval(timer);
    }, []);

    const formatTime = (s: number) => {
        const mins = Math.floor(s / 60);
        const secs = s % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <View style={styles.container}>
            <View style={styles.ambientGlow} />

            <View style={[styles.content, { paddingTop: insets.top + 60, paddingBottom: insets.bottom + 40 }]}>
                <View style={styles.header}>
                    <Text style={styles.logo}>FYNIX</Text>
                    <View style={styles.statusBadge}>
                        <View style={styles.recordDot} />
                        <Text style={styles.status}>Vision läuft... {formatTime(callTime)}</Text>
                    </View>
                </View>

                <View style={styles.mascotArea}>
                    <View style={styles.pulseContainer}>
                        <View style={styles.pulseOuter} />
                        <View style={styles.pulseInner} />
                    </View>
                    <View style={styles.avatarWrapper}>
                        <Image source={{ uri: MASCOT.happy }} style={styles.mascot} />
                    </View>
                    <Text style={styles.mascotLabel}>Antiker Begleiter</Text>
                </View>

                <View style={styles.controls}>
                    <Pressable
                        onPress={() => setMuted(!muted)}
                        style={[styles.controlBtn, muted && styles.controlBtnActive]}
                    >
                        {muted ? <MicOff size={24} color="black" /> : <Mic size={24} color="white" />}
                        <Text style={[styles.controlLabel, muted && { color: 'black' }]}>{muted ? 'Stumm' : 'Sprechen'}</Text>
                    </Pressable>

                    <Pressable
                        onPress={() => setScreen('home')}
                        style={styles.hangupBtn}
                    >
                        <View style={styles.hangupInner}>
                            <PhoneOff size={32} color="white" />
                        </View>
                    </Pressable>

                    <View style={styles.controlBtn}>
                        <Sparkles size={24} color="white" />
                        <Text style={styles.controlLabel}>Magie</Text>
                    </View>
                </View>
            </View>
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
        top: '20%',
        left: '10%',
        width: SCREEN_WIDTH * 0.8,
        height: SCREEN_WIDTH * 0.8,
        borderRadius: SCREEN_WIDTH * 0.4,
        backgroundColor: 'rgba(139, 92, 246, 0.08)',
    },
    content: {
        flex: 1,
        justifyContent: 'space-between',
        paddingHorizontal: 40,
    },
    header: {
        alignItems: 'center',
    },
    logo: {
        fontSize: 28,
        fontWeight: 'bold',
        color: THEME.colors.foreground,
        fontFamily: THEME.fonts.display,
        letterSpacing: 4,
        marginBottom: 12,
    },
    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingHorizontal: 16,
        paddingVertical: 8,
        backgroundColor: 'rgba(255,255,255,0.05)',
        borderRadius: 20,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
    },
    recordDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#ef4444',
    },
    status: {
        color: THEME.colors.mutedForeground,
        fontSize: 14,
        fontWeight: '600',
    },
    mascotArea: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    pulseContainer: {
        position: 'absolute',
        justifyContent: 'center',
        alignItems: 'center',
    },
    pulseOuter: {
        width: 280,
        height: 280,
        borderRadius: 140,
        backgroundColor: 'rgba(139, 92, 246, 0.05)',
        borderWidth: 1,
        borderColor: 'rgba(139, 92, 246, 0.1)',
    },
    pulseInner: {
        width: 220,
        height: 220,
        borderRadius: 110,
        backgroundColor: 'rgba(139, 92, 246, 0.08)',
        position: 'absolute',
    },
    avatarWrapper: {
        width: 180,
        height: 180,
        borderRadius: 90,
        backgroundColor: THEME.colors.card,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: THEME.colors.cardBorder,
        ...THEME.glow,
    },
    mascot: {
        width: 140,
        height: 140,
        resizeMode: 'contain',
    },
    mascotLabel: {
        marginTop: 24,
        color: THEME.colors.foreground,
        fontSize: 18,
        fontWeight: 'bold',
        fontFamily: THEME.fonts.display,
        letterSpacing: 1,
    },
    controls: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    controlBtn: {
        width: 70,
        alignItems: 'center',
        gap: 10,
    },
    controlLabel: {
        color: THEME.colors.mutedForeground,
        fontSize: 11,
        fontWeight: 'bold',
        textTransform: 'uppercase',
    },
    controlBtnActive: {
        opacity: 0.8,
    },
    hangupBtn: {
        width: 90,
        height: 90,
        borderRadius: 45,
        backgroundColor: 'rgba(239, 68, 68, 0.15)',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#ef4444',
    },
    hangupInner: {
        width: 70,
        height: 70,
        borderRadius: 35,
        backgroundColor: '#ef4444',
        justifyContent: 'center',
        alignItems: 'center',
        ...THEME.glow,
    },
});
