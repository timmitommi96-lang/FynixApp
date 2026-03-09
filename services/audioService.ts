import { Audio } from 'expo-av';

let currentSound: Audio.Sound | null = null;
let currentUrl: string | null = null;

export async function playGlobalSound(
    url: string,
    onPlaybackStatusUpdate?: (status: any) => void
): Promise<Audio.Sound | null> {
    if (!url) return null;

    try {
        if (currentSound) {
            await currentSound.unloadAsync();
            currentSound = null;
            currentUrl = null;
        }

        const { sound } = await Audio.Sound.createAsync(
            {
                uri: url,
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0.0.0 Safari/537.36',
                    'Referer': 'https://www.jiosaavn.com/'
                }
            },
            { shouldPlay: true, volume: 1.0 },
            onPlaybackStatusUpdate
        );

        currentSound = sound;
        currentUrl = url;
        return sound;
    } catch (e) {
        console.error("Global Audio Play Error", e);
        return null;
    }
}

export async function stopGlobalSound() {
    if (currentSound) {
        try {
            await currentSound.stopAsync();
            await currentSound.unloadAsync();
        } catch (e) {
            // ignore
        }
        currentSound = null;
        currentUrl = null;
    }
}

export async function toggleGlobalSound(play: boolean) {
    if (!currentSound) return;
    try {
        if (play) await currentSound.playAsync();
        else await currentSound.pauseAsync();
    } catch (e) {
        console.error("Toggle Global Sound Error", e);
    }
}

export function getCurrentSoundUrl() {
    return currentUrl;
}
