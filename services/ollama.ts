/**
 * V2: Cloud KI Services – Chat, Image Generation
 * Keyless & Free via Pollinations AI
 */

import { generateCompletion } from './ai';

export const OLLAMA_TEXT_MODEL = 'openai-fast';
export const OLLAMA_VISION_MODEL = 'openai-fast';

export interface OllamaChatOptions {
  prompt: string;
  model: string;
  images?: string[];
}

/** Cloud KI-Chat via Pollinations AI – keyless & native */
export async function ollamaChat({ prompt, model, images }: OllamaChatOptions): Promise<string> {
  const res = await generateCompletion('', prompt, OLLAMA_TEXT_MODEL);
  if (res.success) return res.text;
  throw new Error(res.error || 'Vision gestört');
}

/** Chat mit Nachrichtenverlauf via Pollinations AI */
export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
  images?: string[];
}

export async function ollamaChatMessages(model: string, messages: ChatMessage[]): Promise<string> {
  const systemMsg = messages.find(m => m.role === 'system')?.content;
  const lastUserMsg = messages.filter(m => m.role === 'user').pop()?.content || '';

  const res = await generateCompletion('', lastUserMsg, OLLAMA_TEXT_MODEL, { systemPrompt: systemMsg });
  if (res.success) return res.text;
  throw new Error(res.error || 'Vision gestört');
}

/** Bild generieren via Pollinations AI (Keyless) */
export async function generateImage(prompt: string): Promise<string> {
  try {
    const imageUrl = `https://pollinations.ai/p/${encodeURIComponent(prompt)}?width=1024&height=1024&seed=${Math.floor(Math.random() * 1000000)}&nologo=true`;
    return imageUrl;
  } catch (err: any) {
    console.error('Image Error:', err);
    throw new Error('Bildgenerierung fehlgeschlagen');
  }
}

export const OLLAMA_BASE_URL = 'https://text.pollinations.ai';
