// Service for fetching music metadata and previews via YouTube Data API v3
import { Song } from './musicData';

const YOUTUBE_API_KEY = 'ENTER_YOUR_YOUTUBE_API_KEY'; // Placeholder - User needs to provide this or use a proxy

export interface MusicParams {
    genre?: string;
    artist?: string;
    limit?: number;
}

/**
 * Fetches full-length songs from an unofficial JioSaavn API.
 * High stability, no key required, full length mp4a/mp3 at 320kbps.
 */
export async function fetchSongsFromApi(params: MusicParams): Promise<Song[]> {
    const { genre, artist, limit = 15 } = params;

    try {
        const query = artist || genre || 'pop';
        const url = `https://jiosaavn-api-privatecvc2.vercel.app/search/songs?query=${encodeURIComponent(query)}&limit=${limit}`;

        const response = await fetch(url);
        if (!response.ok) {
            console.error("JioSaavn API error:", response.status);
            return [];
        }

        const json = await response.json();
        const data = json.data?.results;

        console.log("JioSaavn API Results Count:", data?.length || 0);

        if (!data || data.length === 0) {
            console.warn("No songs found on JioSaavn for:", query);
            return [];
        }

        return data.map((item: any) => {
            // Pick highest quality image
            const images = item.image || [];
            const coverUrl = images[images.length - 1]?.link || 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=500&h=500&auto=format';

            // Pick highest quality audio
            const dls = item.downloadUrl || [];
            const audioUrl = dls.find((d: any) => d.quality === '320kbps')?.link || dls[0]?.link || '';

            return {
                id: String(item.id),
                title: item.name,
                artist: item.primaryArtists || 'Unknown Artist',
                genre: item.language || 'Pop',
                coverUrl,
                audioUrl,
            };
        });
    } catch (err) {
        console.error("iTunes API Fetch Error:", err);
        return [];
    }
}

/**
 * Legacy placeholder - Not needed for iTunes since it returns everything in one call.
 */
export async function fetchStreamUrl(id: string): Promise<string | null> {
    return null;
}

/**
 * Fetches specific metadata from MusicBrainz for a better description
 */
export async function getMusicBrainzMeta(artist: string) {
    try {
        const url = `https://musicbrainz.org/ws/2/artist?query=artist:${encodeURIComponent(artist)}&fmt=json`;
        const res = await fetch(url, { headers: { 'User-Agent': 'FynixApp/1.0 ( fynix@example.com )' } });
        if (res.ok) return await res.json();
    } catch {
        return null;
    }
}
