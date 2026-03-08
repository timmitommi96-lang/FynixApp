// Handles communication with Backend API (Pollinations AI - Keyless & Free)
// React Native compatible – uses AsyncStorage instead of localStorage

import AsyncStorage from '@react-native-async-storage/async-storage';

async function getUserId(): Promise<string> {
    try {
        let userId = await AsyncStorage.getItem('fynix_user_id');
        if (!userId) {
            userId = 'user_' + Math.random().toString(36).substring(2, 15);
            await AsyncStorage.setItem('fynix_user_id', userId);
        }
        return userId;
    } catch {
        return 'user_fallback';
    }
}

export interface AIResponse {
    text: string;
    success: boolean;
    error?: string;
}

export interface AIOptions {
    systemPrompt?: string;
    temperature?: number;
    json?: boolean;
}

// Global throttle to prevent simultaneous requests hitting rate limits
let lastRequestTime = 0;
const MIN_REQUEST_GAP = 800; // 0.8s minimum between any AI calls

/**
 * Safely parses JSON string, handles markdown code blocks
 */
export function safeJsonParse<T>(text: string, fallback: T | null = null): T | null {
    if (!text || text.trim() === '') return fallback;
    try {
        let cleanText = text.trim();
        if (cleanText.includes('```')) {
            const matches = cleanText.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
            if (matches && matches[1]) {
                cleanText = matches[1].trim();
            } else {
                cleanText = cleanText.replace(/```(?:json)?/g, '').replace(/```/g, '').trim();
            }
        }
        return JSON.parse(cleanText) as T;
    } catch (e) {
        console.error('JSON Parse Error:', e, 'Text:', text.substring(0, 200));
        return fallback;
    }
}

/**
 * Generates a completion using Pollinations AI (Keyless & Free).
 * Primary: 'openai-fast' for maximum speed.
 */
export async function generateCompletion(
    baseUrl: string,
    prompt: string,
    model: string = 'openai-fast',
    options?: AIOptions
): Promise<AIResponse> {
    const now = Date.now();
    const wait = Math.max(0, MIN_REQUEST_GAP - (now - lastRequestTime));
    if (wait > 0) {
        await new Promise(r => setTimeout(r, wait));
    }
    lastRequestTime = Date.now();

    try {
        const messages = [];
        if (options?.systemPrompt) {
            messages.push({ role: 'system', content: options.systemPrompt });
        }
        messages.push({ role: 'user', content: prompt });

        const response = await fetch('https://text.pollinations.ai/', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                messages,
                model: model,
                temperature: options?.temperature || 0.7,
                jsonMode: options?.json || false,
                seed: Math.floor(Math.random() * 1000000), // Randomize seed to bypass some caches
            }),
        });

        if (response.status === 429) {
            throw new Error('Limit erreicht. (429)');
        }

        if (!response.ok) {
            throw new Error(`AI API Fehler: ${response.status}`);
        }

        const text = await response.text();
        if (!text || text.trim() === '') {
            throw new Error('Leere Antwort erhalten.');
        }

        return {
            text: text,
            success: true,
        };
    } catch (err: any) {
        console.error(`Pollinations ERROR (${model}):`, err);
        return {
            text: '',
            success: false,
            error: err.message || 'Vision gestört 🌌',
        };
    }
}

/**
 * Enhanced wrapper with Model Fallback for 100% reliability
 */
export async function generateCompletionWithRetry(
    baseUrl: string,
    prompt: string,
    preferredModel: string = 'openai-fast',
    options?: AIOptions
): Promise<AIResponse> {
    // Model fallback chain: Primary -> Alternative -> Backup
    const models = [preferredModel, 'openai', 'mistral'];
    let lastRes: AIResponse = { text: '', success: false, error: 'Start' };

    for (const model of models) {
        lastRes = await generateCompletion(baseUrl, prompt, model, options);
        if (lastRes.success) return lastRes;

        // If it's a 429, wait a bit longer before switching model
        if (lastRes.error?.includes('429')) {
            await new Promise(r => setTimeout(r, 1500));
        }
    }

    return lastRes;
}

export interface AIFeedItem {
    category: string;
    title: string;
    content: string;
    quiz: {
        type: 'mc' | 'tf';
        question: string;
        options: string[];
        correct: number;
    };
}

/**
 * A specialized function to generate a new Fact for the Endless Feed
 */
export async function generateFeedFact(baseUrl: string, userAge: string, interests: string, language: string = 'de'): Promise<AIFeedItem | null> {
    const systemPrompt = `Du bist FYNIX, ein 847-jähriger Drache mit Young-Bro-Vibe. 
Krasses Wissen für die ${userAge}. Klasse.
Interessen: ${interests}.
Antworte NUR mit JSON:
{
  "category": "Thema",
  "title": "Titel",
  "content": "Kurz & Tuff (max 3 Sätze)",
  "quiz": { "type": "mc", "question": "Frage", "options": ["A", "B", "C", "D"], "correct": 0 }
}
Sprache: "${language}". Nutze extreme Jugendsprache.`;

    const res = await generateCompletionWithRetry('', 'Generiere Fakt.', 'openai-fast', { systemPrompt, temperature: 0.8, json: true });
    if (res.success) {
        return safeJsonParse<AIFeedItem>(res.text);
    }
    return null;
}

/**
 * Chat with the AI.
 */
export async function chatWithAI(baseUrl: string, history: { role: string, content: string }[], message: string): Promise<AIResponse> {
    const systemPrompt = history.find(m => m.role === 'system')?.content || 'Du bist Fynix.';
    return generateCompletionWithRetry('', message, 'openai-fast', { systemPrompt, temperature: 0.7 });
}

/**
 * Generates personalized Fynix feedback for a quiz answer.
 */
export async function generateQuizFeedback(
    question: string,
    userAnswer: string,
    correctAnswer: string,
    isCorrect: boolean,
    roastLevel: number = 3,
    language: string = 'de'
): Promise<string> {
    const systemPrompt = `Du bist FYNIX. Roast-Level: ${roastLevel}/5.
User hat ${isCorrect ? 'RICHTIG' : 'FALSCH'} geantwortet.
Sprache: "${language}". Kurz & Slay (max 10 Wörter).`;

    const prompt = `Frage: "${question}"\nAntwort: "${userAnswer}"\nRichtig: "${correctAnswer}"`;

    const res = await generateCompletionWithRetry('', prompt, 'openai-fast', { systemPrompt, temperature: 0.8 });
    return res.success ? res.text.trim() : (isCorrect ? 'Stabil! ✅' : `Nah. 💀`);
}
