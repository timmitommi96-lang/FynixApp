// Nutzt relative URLs - funktioniert auf jeder Port!
const API_BASE_URL = '';

// Chat with AI (25s cooldown)
export async function chatWithAI(prompt: string, userId: string) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt, userId })
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
  } catch (error) {
    console.error('Error in chatWithAI:', error);
    throw error;
  }
}

// Generate summary as PDF or image (2min cooldown for image)
export async function generateSummary(text: string, format: 'pdf' | 'image', userId: string) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/summary`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, format, userId })
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
  } catch (error) {
    console.error('Error in generateSummary:', error);
    throw error;
  }
}

// Generate image from prompt (2min cooldown)
export async function generateImage(prompt: string, userId: string) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/image/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt, userId })
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
  } catch (error) {
    console.error('Error in generateImage:', error);
    throw error;
  }
}

// Speak text using TTS
export async function speakText(text: string) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/voice/speak`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text })
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
  } catch (error) {
    console.error('Error in speakText:', error);
    throw error;
  }
}
