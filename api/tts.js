module.exports = async (req, res) => {
    const text = req.query.q;
    const lang = /^[a-z]{2,3}$/.test(req.query.lang || '') ? req.query.lang : 'kn';
    if (!text) {
        res.status(400).send('missing q param');
        return;
    }

    try {
        const upstream = await fetch(
            `https://translate.googleapis.com/translate_tts?ie=UTF-8&tl=${lang}&client=gtx&q=${encodeURIComponent(String(text).slice(0, 200))}`,
            { headers: { 'User-Agent': 'Mozilla/5.0', 'Referer': 'https://translate.google.com/' } }
        );
        if (!upstream.ok) {
            res.status(upstream.status).end();
            return;
        }
        const audio = Buffer.from(await upstream.arrayBuffer());
        res.setHeader('Content-Type', 'audio/mpeg');
        res.setHeader('Cache-Control', 'public, max-age=86400');
        res.status(200).send(audio);
    } catch (err) {
        res.status(502).end();
    }
};
