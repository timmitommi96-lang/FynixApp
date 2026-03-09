export interface MusicAnalysis {
    genre: string;
    similarArtists: string[];
}

import { generateCompletionWithRetry, safeJsonParse } from './ai';

const ARTIST_MAP: Record<string, MusicAnalysis> = {
    'the weeknd': { genre: 'R&B/Pop', similarArtists: ['Drake', 'Post Malone', 'Travis Scott'] },
    'drake': { genre: 'Hip-Hop/Rap', similarArtists: ['The Weeknd', 'Future', 'Lil Baby'] },
    'taylor swift': { genre: 'Pop/Country', similarArtists: ['Olivia Rodrigo', 'Sabrina Carpenter', 'Ariana Grande'] },
    'billie eilish': { genre: 'Alt-Pop', similarArtists: ['Lana Del Rey', 'Lorde', 'Finneas'] },
    'travis scott': { genre: 'Cloud Rap', similarArtists: ['21 Savage', 'Metro Boomin', 'Future'] },
    'bad bunny': { genre: 'Reggaeton', similarArtists: ['J Balvin', 'Rauw Alejandro', 'Karol G'] },
    'kendrick lamar': { genre: 'Conscious Rap', similarArtists: ['J. Cole', 'Baby Keem', 'Pusha T'] },
    'dua lipa': { genre: 'Dance-Pop', similarArtists: ['Bebe Rexha', 'Ava Max', 'Miley Cyrus'] },
    'eminem': { genre: 'Hip-Hop', similarArtists: ['50 Cent', 'Dr. Dre', 'Logic'] },
    'linkin park': { genre: 'Nu-Metal/Rock', similarArtists: ['Evanescence', 'Bring Me The Horizon', 'Limp Bizkit'] },
};

const DEFAULT_ANALYSIS: MusicAnalysis = {
    genre: 'Mixed Vibes',
    similarArtists: ['Post Malone', 'The Weeknd', 'Drake'],
};

/**
 * Simulates a local AI analysis of a music artist.
 * Returns genre and similar artists.
 */
export async function analyzeArtist(name: string): Promise<MusicAnalysis> {
    const normalized = name.toLowerCase().trim();

    // Quick check for local map first
    if (ARTIST_MAP[normalized]) return ARTIST_MAP[normalized];

    // Real-time AI for better results
    try {
        const systemPrompt = `Du bist FYNIX. Analysiere den Musik-Artist "${name}".
Antworte NUR mit JSON:
{
  "genre": "Hauptgenre (z.B. Phonk, Hip-Hop, Pop)",
  "similarArtists": ["Artist 1", "Artist 2", "Artist 3"]
}`;

        const res = await generateCompletionWithRetry('', `Analysiere ${name}`, 'openai-fast', { systemPrompt, json: true });
        if (res.success) {
            const parsed = safeJsonParse<MusicAnalysis>(res.text);
            if (parsed && parsed.genre) return parsed;
        }
    } catch (err) {
        console.error("AI Music Analysis Error", err);
    }

    // Fallback search
    const found = Object.keys(ARTIST_MAP).find(k => normalized.includes(k) || k.includes(normalized));
    if (found) return ARTIST_MAP[found];

    return DEFAULT_ANALYSIS;
}

/**
 * Helper to get a welcome text from Fynix based on the analysis
 */
export function getTasteRoast(analysis: MusicAnalysis, mascotName: string = 'Fynix'): string {
    const responses = [
        `Yo, ${analysis.genre}? Stabil! Erinnert mich an meine Zeit in den 80ern... also 1280 😂`,
        `Oha, du hörst ${analysis.similarArtists[0]}? Du hast echt Geschmack, Bro! 🔥`,
        `${analysis.genre} Vibes sind genau das, was wir hier brauchen. Let's go! 🎧`,
    ];
    return responses[Math.floor(Math.random() * responses.length)];
}
