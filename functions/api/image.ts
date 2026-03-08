const COOLDOWN_IMAGE = 120000;
const cooldowns = new Map();

function checkCooldown(userId: string): number | null {
    const key = `image:${userId}`;
    const last = cooldowns.get(key);
    if (!last) return null;

    const remaining = COOLDOWN_IMAGE - (Date.now() - last);
    if (remaining <= 0) {
        cooldowns.delete(key);
        return null;
    }
    return Math.ceil(remaining / 1000);
}

function setCooldown(userId: string) {
    cooldowns.set(`image:${userId}`, Date.now());
}

export async function onRequest(context: any) {
    const { request } = context;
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

        const wait = checkCooldown(userId);
        if (wait) {
            return new Response(JSON.stringify({ error: 'Cooldown active', secondsRemaining: wait }), {
                status: 429,
                headers: { 'Content-Type': 'application/json', ...corsHeaders }
            });
        }

        setCooldown(userId);

        const pollinationsUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=512&height=512&nologo=true&seed=${Date.now()}`;

        return new Response(JSON.stringify({ image: pollinationsUrl, remainingCooldown: 120 }), {
            headers: { 'Content-Type': 'application/json', ...corsHeaders }
        });

    } catch (err: any) {
        return new Response(JSON.stringify({ error: err.message }), {
            status: 500,
            headers: { 'Content-Type': 'application/json', ...corsHeaders }
        });
    }
}
