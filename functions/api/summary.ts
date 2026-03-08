const COOLDOWN_SUMMARY = 120000;
const cooldowns = new Map();

function checkCooldown(userId: string): number | null {
    const key = `summary:${userId}`;
    const last = cooldowns.get(key);
    if (!last) return null;

    const remaining = COOLDOWN_SUMMARY - (Date.now() - last);
    if (remaining <= 0) {
        cooldowns.delete(key);
        return null;
    }
    return Math.ceil(remaining / 1000);
}

function setCooldown(userId: string) {
    cooldowns.set(`summary:${userId}`, Date.now());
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
        const textBody = await request.text();
        if (!textBody) {
            return new Response(JSON.stringify({ error: 'Empty body' }), {
                status: 400,
                headers: { 'Content-Type': 'application/json', ...corsHeaders }
            });
        }
        const body = JSON.parse(textBody);
        const { text, format, userId } = body;

        if (!text || !format || !userId) {
            return new Response(JSON.stringify({ error: 'text, format and userId required' }), {
                status: 400,
                headers: { 'Content-Type': 'application/json', ...corsHeaders }
            });
        }

        if (format === 'pdf') {
            const html = `<html><body>${text.split('\n').map((p: string) => `<p>${p}</p>`).join('')}</body></html>`;
            return new Response(html, { headers: { 'Content-Type': 'text/html', ...corsHeaders } });
        }

        if (format === 'image') {
            const wait = checkCooldown(userId);
            if (wait) {
                return new Response(JSON.stringify({ error: 'Cooldown active', secondsRemaining: wait }), {
                    status: 429,
                    headers: { 'Content-Type': 'application/json', ...corsHeaders }
                });
            }
            setCooldown(userId);

            const hfKey = env.HUGGINGFACE_KEY;
            const res = await fetch('https://api-inference.huggingface.co/models/black-forest-labs/FLUX.1-dev', {
                method: 'POST',
                headers: { Authorization: `Bearer ${hfKey || ''}`, 'Content-Type': 'application/json' },
                body: JSON.stringify({ inputs: `Summary infographic: ${text.substring(0, 200)}` })
            });

            if (!res.ok) throw new Error(`HF Error: ${res.status}`);
            const buffer = await res.arrayBuffer();
            const base64 = btoa(String.fromCharCode(...new Uint8Array(buffer)));

            return new Response(JSON.stringify({ image: `data:image/png;base64,${base64}`, remainingCooldown: 120 }), {
                headers: { 'Content-Type': 'application/json', ...corsHeaders }
            });
        }

        return new Response(JSON.stringify({ error: 'Invalid format' }), {
            status: 400,
            headers: { 'Content-Type': 'application/json', ...corsHeaders }
        });

    } catch (err: any) {
        return new Response(JSON.stringify({ error: err.message }), {
            status: 500,
            headers: { 'Content-Type': 'application/json', ...corsHeaders }
        });
    }
}
