const COOLDOWN_CHAT = 25000;
const cooldowns = new Map();

function checkCooldown(userId: string): number | null {
    const key = `chat:${userId}`;
    const last = cooldowns.get(key);
    if (!last) return null;

    const remaining = COOLDOWN_CHAT - (Date.now() - last);
    if (remaining <= 0) {
        cooldowns.delete(key);
        return null;
    }
    return Math.ceil(remaining / 1000);
}

function setCooldown(userId: string) {
    cooldowns.set(`chat:${userId}`, Date.now());
}

export async function onRequest(context: any) {
    const { request, env } = context;
    const corsHeaders = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
    };

    if (request.method === 'OPTIONS') {
        return new Response(null, { headers: corsHeaders });
    }

    if (request.method !== 'POST') {
        return new Response(JSON.stringify({ error: 'Method not allowed' }), {
            status: 405,
            headers: { 'Content-Type': 'application/json', ...corsHeaders }
        });
    }

    try {
        const text = await request.text();
        if (!text) {
            return new Response(JSON.stringify({ error: 'Empty body' }), {
                status: 400,
                headers: { 'Content-Type': 'application/json', ...corsHeaders }
            });
        }
        const body = JSON.parse(text);
        const { prompt, userId } = body;

        if (!prompt || !userId) {
            return new Response(JSON.stringify({ error: 'prompt and userId required' }), {
                status: 400,
                headers: { 'Content-Type': 'application/json', ...corsHeaders }
            });
        }

        const wait = checkCooldown(userId);
        if (wait) {
            return new Response(JSON.stringify({ error: 'Cooldown active', secondsRemaining: wait }), {
                status: 429,
                headers: { 'Content-Type': 'application/json', ...corsHeaders }
            });
        }

        setCooldown(userId);

        const apiKey = env.APIFREE_LLM_KEY;
        if (!apiKey) {
            return new Response(JSON.stringify({ error: 'API Key missing (APIFREE_LLM_KEY)' }), {
                status: 500,
                headers: { 'Content-Type': 'application/json', ...corsHeaders }
            });
        }

        const response = await fetch('https://api.apifreellm.com/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: 'deepseek-ai/DeepSeek-V3',
                messages: [{ role: 'user', content: prompt }],
                max_tokens: 2048,
                temperature: 0.7
            })
        });

        if (!response.ok) {
            const err = await response.text();
            return new Response(JSON.stringify({ error: `AI API Error: ${response.status}`, details: err }), {
                status: response.status,
                headers: { 'Content-Type': 'application/json', ...corsHeaders }
            });
        }

        const apiText = await response.text();
        const data = JSON.parse(apiText);
        const reply = data.choices[0].message.content || 'Keine Antwort erhalten';

        return new Response(JSON.stringify({ reply, remainingCooldown: 25 }), {
            headers: { 'Content-Type': 'application/json', ...corsHeaders }
        });

    } catch (err: any) {
        return new Response(JSON.stringify({ error: err.message }), {
            status: 500,
            headers: { 'Content-Type': 'application/json', ...corsHeaders }
        });
    }
}
