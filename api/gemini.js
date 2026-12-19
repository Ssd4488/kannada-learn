const ALLOWED_MODELS = ['gemini-3.8-flash', 'gemini-flash-lite-latest'];

module.exports = async (req, res) => {
    if (req.method !== 'POST') {
        res.status(405).json({ error: { message: 'POST only' } });
        return;
    }

    const key = process.env.GEMINI_API_KEY;
    if (!key) {
        res.status(500).json({ error: { message: 'GEMINI_API_KEY is not set on the server' } });
        return;
    }

    const { model, body } = req.body || {};
    if (!ALLOWED_MODELS.includes(model) || !body || !Array.isArray(body.contents)) {
        res.status(400).json({ error: { message: 'Invalid request' } });
        return;
    }

    try {
        const upstream = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
            {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
                body: JSON.stringify(body)
            }
        );
        const text = await upstream.text();
        res.status(upstream.status).setHeader('Content-Type', 'application/json').send(text);
    } catch (err) {
        res.status(502).json({ error: { message: 'Upstream request failed' } });
    }
};
