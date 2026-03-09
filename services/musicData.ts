// Local Song Registry
// Add your own songs, cover images, and audio URLs/refs here.

export interface Song {
    id: string | number;
    title: string;
    artist: string;
    genre: string;
    coverUrl: string;
    audioUrl: string; // Will be fetched on demand
    videoId?: string; // Legacy
}

/**
 * HOW TO ADD NEW SONGS:
 * 1. Add a new object to the SONGS array below.
 * 2. id: Unique string.
 * 3. title/artist: The song details.
 * 4. genre: Match with analysis if possible.
 * 5. coverUrl: Any valid image URL.
 * 6. audioUrl: A direct link to an MP3 or similar audio file.
 */
export const SONGS: Song[] = [
    {
        id: 's1',
        title: 'Starboy',
        artist: 'The Weeknd',
        genre: 'R&B/Pop',
        coverUrl: 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?q=80&w=200&h=200&auto=format&fit=crop',
        audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', // Example snippet
    },
    {
        id: 's2',
        title: 'God\'s Plan',
        artist: 'Drake',
        genre: 'Hip-Hop/Rap',
        coverUrl: 'https://images.unsplash.com/photo-1493225255756-d9584f8606e9?q=80&w=200&h=200&auto=format&fit=crop',
        audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    },
    {
        id: 's3',
        title: 'Cruel Summer',
        artist: 'Taylor Swift',
        genre: 'Pop/Country',
        coverUrl: 'https://images.unsplash.com/photo-1459749411177-042180ceea72?q=80&w=200&h=200&auto=format&fit=crop',
        audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
    },
    {
        id: 's4',
        title: 'Sicko Mode',
        artist: 'Travis Scott',
        genre: 'Cloud Rap',
        coverUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=200&h=200&auto=format&fit=crop',
        audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
    },
    {
        id: 's5',
        title: 'Bad Guy',
        artist: 'Billie Eilish',
        genre: 'Alt-Pop',
        coverUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=200&h=200&auto=format&fit=crop',
        audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3',
    },
];

/**
 * Filter songs based on analyzed music taste
 */
export function getRecommendedSongs(genre: string, likedIds: string[] = [], dislikedIds: string[] = []): Song[] {
    // Exclude already swiped songs
    const pool = SONGS.filter(s => !likedIds.includes(String(s.id)) && !dislikedIds.includes(String(s.id)));

    // Try to match genre first
    const match = pool.filter(s => s.genre === genre);
    if (match.length > 0) return [...match, ...pool.filter(s => s.genre !== genre)];

    // Fallback to shuffled pool
    return pool.sort(() => Math.random() - 0.5);
}
