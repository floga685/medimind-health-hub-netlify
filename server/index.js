import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, '..');
const envPath = resolve(rootDir, '.env');

if (existsSync(envPath)) {
  const env = readFileSync(envPath, 'utf8');
  for (const line of env.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#') || !trimmed.includes('=')) continue;
    const [key, ...valueParts] = trimmed.split('=');
    if (!process.env[key]) process.env[key] = valueParts.join('=').trim();
  }
}

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const DEFAULT_MODEL = 'llama-3.3-70b-versatile';
const PORT = Number(process.env.API_PORT || 8787);

function sendJson(res, statusCode, body) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(JSON.stringify(body));
}

async function readBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  return Buffer.concat(chunks).toString('utf8');
}

const server = createServer(async (req, res) => {
  if (req.method === 'OPTIONS') return sendJson(res, 200, {});

  if (req.url !== '/api/groq-chat' || req.method !== 'POST') {
    return sendJson(res, 404, { error: 'Not found' });
  }

  try {
    const apiKey = process.env.GROQ_API_KEY;

    if (!apiKey) {
      return sendJson(res, 500, {
        error: 'Missing GROQ_API_KEY. Put your Groq key in the .env file, then restart both terminals.',
      });
    }

    const bodyText = await readBody(req);
    const { messages } = JSON.parse(bodyText || '{}');

    if (!Array.isArray(messages) || messages.length === 0) {
      return sendJson(res, 400, { error: 'Missing messages array.' });
    }

    const groqResponse = await fetch(GROQ_API_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || DEFAULT_MODEL,
        messages,
        temperature: 0.4,
        max_tokens: 700,
      }),
    });

    const data = await groqResponse.json().catch(() => ({}));

    if (!groqResponse.ok) {
      return sendJson(res, groqResponse.status, {
        error: data?.error?.message || 'Groq API request failed. Check your API key, model name, or account limits.',
      });
    }

    return sendJson(res, 200, {
      message: data?.choices?.[0]?.message?.content || '',
    });
  } catch (error) {
    return sendJson(res, 500, {
      error: error instanceof Error ? error.message : 'Unexpected AI server error.',
    });
  }
});

server.listen(PORT, () => {
  console.log(`Groq API server running on http://localhost:${PORT}`);
});
