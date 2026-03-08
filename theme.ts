/**
 * Design Tokens for Fynix (Native)
 * Medieval-Fantasy "Enchanted Scroll" Theme
 * Deep midnight backgrounds, dynamic accents, mystical glow borders
 */

export const THEME = {
    colors: {
        // Core palette — deep midnight
        background: '#0d0b14',       // Deep midnight
        foreground: '#e8e4f0',        // Moonlight silver
        card: 'rgba(22, 18, 36, 0.85)', // Frosted dark glass
        cardForeground: '#e8e4f0',
        muted: '#1e1a2e',            // Muted midnight
        mutedForeground: '#9b8ec4',   // Soft lavender
        destructive: '#ef4444',

        // Default Purple Tokens (Fallbacks)
        primary: '#8b5cf6',
        accent: '#8b5cf6',
        border: 'rgba(139, 92, 246, 0.2)',
        glow: 'rgba(139, 92, 246, 0.12)',
        glowStrong: 'rgba(139, 92, 246, 0.25)',
        cardBorder: 'rgba(139, 92, 246, 0.15)',

        // Medieval extras
        gold: '#f5c842',
        goldSoft: 'rgba(245, 200, 66, 0.15)',
    },
    accents: {
        yellow: {
            primary: '#facc15',
            foreground: '#422006',
            glow: 'rgba(250, 204, 21, 0.12)',
            glowStrong: 'rgba(250, 204, 21, 0.25)',
            border: 'rgba(250, 204, 21, 0.2)'
        },
        green: {
            primary: '#22c55e',
            foreground: '#f0fdf4',
            glow: 'rgba(34, 197, 94, 0.12)',
            glowStrong: 'rgba(34, 197, 94, 0.25)',
            border: 'rgba(34, 197, 94, 0.2)'
        },
        blue: {
            primary: '#3b82f6',
            foreground: '#eff6ff',
            glow: 'rgba(59, 130, 246, 0.12)',
            glowStrong: 'rgba(59, 130, 246, 0.25)',
            border: 'rgba(59, 130, 246, 0.2)'
        },
        purple: {
            primary: '#8b5cf6',
            foreground: '#f5f3ff',
            glow: 'rgba(139, 92, 246, 0.12)',
            glowStrong: 'rgba(139, 92, 246, 0.25)',
            border: 'rgba(139, 92, 246, 0.2)'
        },
        red: {
            primary: '#ef4444',
            foreground: '#fef2f2',
            glow: 'rgba(239, 68, 68, 0.12)',
            glowStrong: 'rgba(239, 68, 68, 0.25)',
            border: 'rgba(239, 68, 68, 0.2)'
        },
    },
    fonts: {
        display: 'Syne-Bold',
        sans: 'DM-Sans',
    },
    radius: {
        sm: 8,
        md: 12,
        lg: 16,
        xl: 20,
        xxl: 24,
        full: 9999,
    },
    glow: {
        shadowColor: '#8b5cf6',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
        elevation: 6,
    }
};

/**
 * Returns a complete dynamic theme based on the accent string
 */
export function getDynamicTheme(accentKey: string = 'purple') {
    const accent = THEME.accents[accentKey as keyof typeof THEME.accents] || THEME.accents.purple;

    return {
        ...THEME,
        colors: {
            ...THEME.colors,
            primary: accent.primary,
            accent: accent.primary,
            primaryForeground: accent.foreground,
            border: accent.border,
            glow: accent.glow,
            glowStrong: accent.glowStrong,
            cardBorder: accent.border,
        },
    };
}
