require('dotenv').config();
const express = require('express');
const cors = require('cors');
const axios = require('axios');
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// ========================
// COOLDOWNS (In-Memory)
// ========================
const cooldowns = {
  chat: new Map(),      // 25 seconds
  image: new Map(),     // 2 minutes
  summary: new Map()    // 2 minutes (for image format)
};

const COOLDOWNS = {
  chat: 25 * 1000,      // 25 seconds
  image: 2 * 60 * 1000, // 2 minutes
  summary: 2 * 60 * 1000 // 2 minutes (image only)
};

// Helper: Check cooldown
function checkCooldown(type, userId) {
  const key = `${type}:${userId}`;
  const last = cooldowns.get(key);
  if (!last) return null;

  const remaining = COOLDOWNS[type] - (Date.now() - last);
  if (remaining <= 0) {
    cooldowns.delete(key);
    return null;
  }
  return Math.ceil(remaining / 1000);
}

// Helper: Set cooldown
function setCooldown(type, userId) {
  const key = `${type}:${userId}`;
  cooldowns.set(key, Date.now());
}

// ========================
// 1) POST /chat
// ========================
app.post('/chat', async (req, res) => {
  try {
    const { prompt, userId } = req.body;

    if (!prompt || !userId) {
      return res.status(400).json({ error: 'prompt and userId required' });
    }

    // Check cooldown
    const wait = checkCooldown('chat', userId);
    if (wait) {
      return res.status(429).json({
        error: 'Cooldown active',
        secondsRemaining: wait
      });
    }

    // Set cooldown
    setCooldown('chat', userId);

    // Call ApiFreeLLM
    const apiKey = process.env.APIFREE_LLM_KEY;
    if (!apiKey || apiKey === 'DEIN_API_KEY_HIER_EINFÜGEN') {
      return res.status(500).json({ error: 'API key not configured' });
    }

    const response = await axios.post(
      'https://api.apifreellm.com/chat/completions',
      {
        model: 'deepseek-ai/DeepSeek-V3',
        messages: [
          { role: 'user', content: prompt }
        ],
        max_tokens: 2048,
        temperature: 0.7
      },
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        },
        timeout: 30000 // 30s timeout
      }
    );

    if (!response.data || !response.data.choices || !response.data.choices[0]) {
      throw new Error('Ungültige Antwort von der KI-API erhalten');
    }

    const reply = response.data.choices[0].message?.content || 'Keine Antwort erhalten';

    res.json({
      reply,
      remainingCooldown: 25
    });

  } catch (err) {
    console.error('Chat error:', err.response?.data || err.message);
    res.status(500).json({ error: err.response?.data?.message || err.message });
  }
});

// ========================
// 2) POST /voice/speak
// ========================
app.post('/voice/speak', (req, res) => {
  const { text } = req.body;

  if (!text) {
    return res.status(400).json({ error: 'text required' });
  }

  // Try to use espeak (Linux) or say (macOS) or npx (cross-platform)
  const isWindows = process.platform === 'win32';

  let cmd;
  if (isWindows) {
    // Windows: using PowerShell SAPI
    cmd = `powershell -Command "Add-Type -AssemblyName System.Speech; $synth = New-Object System.Speech.Synthesis.SpeechSynthesizer; $synth.Rate = 0; $synth.SetOutputToWaveFile('${path.join(__dirname, 'temp.wav')}'); $synth.Speak('${text.replace(/'/g, "''")}'); $synth.SetOutputToDefaultAudioDevice()"`;
  } else if (process.platform === 'darwin') {
    // macOS: say command
    cmd = `say -o ${path.join(__dirname, 'temp.wav')} "${text}"`;
  } else {
    // Linux: espeak
    cmd = `espeak -w ${path.join(__dirname, 'temp.wav')} "${text}"`;
  }

  exec(cmd, (err) => {
    if (err) {
      console.error('TTS error:', err);
      return res.status(500).json({ error: 'TTS failed', details: err.message });
    }

    // Send file and cleanup
    const wavPath = path.join(__dirname, 'temp.wav');
    res.download(wavPath, 'speech.wav', (err) => {
      fs.unlinkSync(wavPath); // Cleanup
    });
  });
});

// ========================
// 3) POST /summary
// ========================
app.post('/summary', async (req, res) => {
  try {
    const { text, format, userId } = req.body;

    if (!text || !format) {
      return res.status(400).json({ error: 'text and format required' });
    }

    // PDF format: unlimited, no cooldown
    if (format === 'pdf') {
      // Simple text-to-PDF (using basic HTML-to-PDF approach)
      // For production, use puppeteer or pdfkit
      const html = `
        <html>
          <head><style>body{font-family:Arial;padding:40px;line-height:1.6;}</style></head>
          <body>${text.split('\n').map(p => `<p>${p}</p>`).join('')}</body>
        </html>
      `;

      // Return as HTML that browser can print to PDF
      res.setHeader('Content-Type', 'text/html');
      return res.send(html);
    }

    // Image format: 2 min cooldown
    if (format === 'image') {
      const wait = checkCooldown('summary', userId);
      if (wait) {
        return res.status(429).json({
          error: 'Cooldown active',
          secondsRemaining: wait
        });
      }
      setCooldown('summary', userId);

      // Use free image generation API (HuggingFace Inference API - no key needed for small usage)
      try {
        const response = await axios.post(
          'https://api-inference.huggingface.co/models/black-forest-labs/FLUX.1-dev',
          { inputs: `Summary infographic: ${text.substring(0, 200)}` },
          {
            headers: { Authorization: `Bearer ${process.env.HUGGINGFACE_KEY || ''}` },
            responseType: 'arraybuffer'
          }
        );

        const base64 = Buffer.from(response.data).toString('base64');
        res.json({
          image: `data:image/png;base64,${base64}`,
          remainingCooldown: 120
        });
      } catch (imgErr) {
        // Fallback: return text as styled image placeholder
        res.json({
          image: null,
          text: text.substring(0, 500),
          note: 'Image generation unavailable, showing text',
          remainingCooldown: 120
        });
      }
    }

  } catch (err) {
    console.error('Summary error:', err);
    res.status(500).json({ error: err.message });
  }
});

// ========================
// 4) POST /image/generate
// ========================
app.post('/image/generate', async (req, res) => {
  try {
    const { prompt, userId } = req.body;

    if (!prompt || !userId) {
      return res.status(400).json({ error: 'prompt and userId required' });
    }

    // Check cooldown
    const wait = checkCooldown('image', userId);
    if (wait) {
      return res.status(429).json({
        error: 'Cooldown active',
        secondsRemaining: wait
      });
    }

    setCooldown('image', userId);

    // Using HuggingFace Inference API (free tier available)
    // Alternative: https://pollinations.ai/prompt/{prompt}
    try {
      const response = await axios.post(
        'https://api-inference.huggingface.co/models/black-forest-labs/FLUX.1-dev',
        { inputs: prompt },
        {
          headers: {
            Authorization: `Bearer ${process.env.HUGGINGFACE_KEY || ''}`
          },
          responseType: 'arraybuffer',
          timeout: 45000 // 45s timeout
        }
      );

      if (!response.data || response.data.byteLength === 0) {
        throw new Error('Keine Bilddaten erhalten');
      }

      const base64 = Buffer.from(response.data).toString('base64');
      res.json({
        image: `data:image/png;base64,${base64}`,
        remainingCooldown: 120
      });
    } catch (imgErr) {
      // Fallback: use pollinations.ai (no key required)
      const pollinationsUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=512&height=512&nologo=true`;
      res.json({
        image: pollinationsUrl,
        remainingCooldown: 120
      });
    }

  } catch (err) {
    console.error('Image error:', err);
    res.status(500).json({ error: err.message });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date() });
});

// Start().toISOString server
app.listen(PORT, () => {
  console.log(`🚀 Fynix Backend läuft auf http://localhost:${PORT}`);
  console.log(`
Endpoints:
  POST /chat         - Chat mit KI (25s Cooldown)
  POST /voice/speak  - Text zu Sprache
  POST /summary      - Zusammenfassung (PDF unlimited, Image 2min)
  POST /image/generate - Bild generieren (2min Cooldown)
  GET  /health       - Health Check
  `);
});
