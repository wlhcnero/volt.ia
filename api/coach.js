// Vercel serverless function: the real AI coach behind the chat screen.
//
// The client (app/src/state/useVoltApp.js `send()`) POSTs
//   { messages: [{role, content}...], context: {objectif, kcalTarget, ...} }
// and expects { text } back. Any non-200 makes the client fall back to its
// canned replies, so this function fails loudly rather than half-working.
//
// Raw fetch instead of @anthropic-ai/sdk on purpose: the repo has no root
// package.json (the app builds from app/ via vercel.json), and keeping this
// dependency-free means the function needs no install step at all.

const MODEL = 'claude-opus-4-8';

const GOAL_LABELS = {
  perte: 'perte de poids',
  muscle: 'prise de muscle',
  forme: 'remise en forme',
  perf: 'performance',
};

function systemPrompt(ctx = {}) {
  const goal = GOAL_LABELS[ctx.objectif] || ctx.objectif || 'non précisé';
  return [
    "Tu es le coach VOLT : un coach sportif et nutritionnel français, intégré à l'app VOLT Coach IA (5 €/mois).",
    'Ton style : direct, motivant, chaleureux mais sans blabla — comme un bon coach de salle. Tutoie toujours.',
    'Réponds en français, en 2 à 5 phrases maximum. Pas de listes à puces sauf si on te demande un plan précis. Pas de markdown.',
    'Appuie-toi sur les données du jour de l’utilisateur quand c’est pertinent, sans les réciter mécaniquement :',
    `- Objectif : ${goal}`,
    `- Poids actuel : ${ctx.poids ?? '?'} kg`,
    `- Cible calorique du jour : ${ctx.kcalTarget ?? '?'} kcal (dont ${ctx.protTarget ?? '?'} g de protéines)`,
    `- Séance du jour : ${ctx.exosFaits ?? 0}/${ctx.exosTotal ?? '?'} exercices validés`,
    `- Repas cochés aujourd'hui : ${ctx.repasCoches ?? 0}/4`,
    'Reste dans ton rôle de coach fitness/nutrition. Si on te demande autre chose (médical sérieux, hors sujet), redirige gentiment vers un professionnel ou recentre sur l’entraînement.',
    'Ne prescris jamais de médicaments ni de régimes extrêmes.',
  ].join('\n');
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'method not allowed' });
    return;
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    // Not configured: 503 so the client quietly uses its canned replies.
    res.status(503).json({ error: 'coach not configured' });
    return;
  }

  const { messages, context } = req.body || {};
  if (!Array.isArray(messages) || messages.length === 0) {
    res.status(400).json({ error: 'messages required' });
    return;
  }

  // Only keep well-formed turns, capped, so a hostile client can't inflate the bill.
  const history = messages
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
    .slice(-12)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 2000) }));
  if (history.length === 0 || history[history.length - 1].role !== 'user') {
    res.status(400).json({ error: 'last message must be from user' });
    return;
  }

  try {
    const apiRes = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 1024,
        thinking: { type: 'adaptive' },
        system: systemPrompt(context),
        messages: history,
      }),
    });

    if (!apiRes.ok) {
      const detail = await apiRes.text().catch(() => '');
      console.error('anthropic error', apiRes.status, detail.slice(0, 500));
      res.status(502).json({ error: 'coach upstream error' });
      return;
    }

    const data = await apiRes.json();
    const text = (data.content || [])
      .filter((block) => block.type === 'text')
      .map((block) => block.text)
      .join('')
      .trim();

    if (!text) {
      res.status(502).json({ error: 'empty reply' });
      return;
    }
    res.status(200).json({ text });
  } catch (err) {
    console.error('coach handler failed', err);
    res.status(502).json({ error: 'coach unavailable' });
  }
}
