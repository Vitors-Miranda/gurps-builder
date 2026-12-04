const CF_TIMEOUT_MS = 60000;
const MAX_BODY_BYTES = 16 * 1024;
const CF_MODEL = '@cf/black-forest-labs/flux-1-schnell';

function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') {
    return req.body;
  }

  if (typeof req.body === 'string') {
    return JSON.parse(req.body);
  }

  const chunks = [];
  let totalBytes = 0;

  for await (const chunk of req) {
    const buffer = typeof chunk === 'string' ? Buffer.from(chunk) : chunk;
    totalBytes += buffer.length;
    if (totalBytes > MAX_BODY_BYTES) {
      throw new Error('Corpo da requisição excede o limite permitido.');
    }
    chunks.push(buffer);
  }

  const raw = Buffer.concat(chunks).toString('utf8').trim();
  return raw ? JSON.parse(raw) : {};
}

function getCloudflareCredentials() {
  const accountId = (
    process.env.CLOUDFLARE_ACCOUNT_ID ||
    process.env.VITE_CLOUDFLARE_ACCOUNT_ID ||
    ''
  ).trim();
  const apiToken = (
    process.env.CLOUDFLARE_API_TOKEN ||
    process.env.VITE_CLOUDFLARE_API_TOKEN ||
    ''
  ).trim();

  return { accountId, apiToken };
}

function extractCloudflareError(parsedOrText, fallbackStatus) {
  if (typeof parsedOrText === 'object' && parsedOrText !== null) {
    const firstErr = Array.isArray(parsedOrText.errors) ? parsedOrText.errors[0] : null;
    if (firstErr?.message) {
      return firstErr.message;
    }
    if (typeof parsedOrText.error === 'string' && parsedOrText.error.trim()) {
      return parsedOrText.error.trim();
    }
  }
  if (typeof parsedOrText === 'string' && parsedOrText.trim()) {
    return parsedOrText.trim();
  }
  return `Cloudflare Workers AI retornou status ${fallbackStatus}.`;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return sendJson(res, 405, { error: 'Método não permitido. Use POST.' });
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch {
    return sendJson(res, 400, { error: 'JSON inválido na requisição.' });
  }

  const rawPrompt =
    typeof body?.fullPrompt === 'string'
      ? body.fullPrompt
      : typeof body?.prompt === 'string'
        ? body.prompt
        : '';
  const fullPrompt = rawPrompt.trim();

  if (!fullPrompt) {
    return sendJson(res, 400, { error: 'O campo "prompt" (ou "fullPrompt") é obrigatório.' });
  }
  if (fullPrompt.length > 2000) {
    return sendJson(res, 400, { error: 'O prompt ultrapassa o limite de 2000 caracteres.' });
  }

  const { accountId, apiToken } = getCloudflareCredentials();
  if (!accountId || !apiToken) {
    return sendJson(res, 500, {
      error:
        'Variáveis CLOUDFLARE_ACCOUNT_ID e CLOUDFLARE_API_TOKEN não configuradas no servidor.',
    });
  }

  const endpoint = `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/${CF_MODEL}`;

  let cfResponse;
  try {
    cfResponse = await fetch(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt: fullPrompt,
        steps: 4,
      }),
      signal: AbortSignal.timeout(CF_TIMEOUT_MS),
    });
  } catch (networkErr) {
    console.error('Erro de rede ao chamar Cloudflare Workers AI:', networkErr);
    return sendJson(res, 502, {
      error:
        networkErr instanceof Error && networkErr.message
          ? `Falha ao conectar com a Cloudflare Workers AI: ${networkErr.message}`
          : 'Falha de rede ao conectar com a Cloudflare Workers AI.',
    });
  }

  const rawText = await cfResponse.text().catch(() => '');
  let parsed = null;
  try {
    parsed = rawText ? JSON.parse(rawText) : null;
  } catch {
    // Resposta não-JSON
  }

  if (!cfResponse.ok || (parsed && parsed.success === false)) {
    const status = cfResponse.ok ? 502 : cfResponse.status;
    const message = extractCloudflareError(parsed || rawText, status);
    console.error(`Erro Cloudflare Workers AI [${status}]:`, message);
    return sendJson(res, status, {
      error: `Erro Cloudflare AI (${status}): ${message}`,
    });
  }

  const base64Image = parsed?.result?.image;
  if (typeof base64Image !== 'string' || !base64Image.trim()) {
    return sendJson(res, 502, {
      error: 'A Cloudflare Workers AI não retornou uma imagem válida.',
    });
  }

  const image = base64Image.startsWith('data:')
    ? base64Image
    : `data:image/jpeg;base64,${base64Image}`;

  return sendJson(res, 200, { image });
}