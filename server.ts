import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { GoogleGenAI } from '@google/genai';

interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

interface ChatRequestBody {
  message?: unknown;
  documentTitle?: unknown;
  documentText?: unknown;
  history?: unknown;
}

const PORT = Number(process.env.PORT) || 3000;
const app = express();
app.use(express.json({ limit: '64kb' }));

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function sanitizeHistory(raw: unknown): ChatTurn[] {
  if (!Array.isArray(raw)) return [];
  const clean: ChatTurn[] = [];
  for (const entry of raw.slice(-14)) {
    if (
      entry &&
      typeof entry === 'object' &&
      'role' in entry &&
      'content' in entry &&
      (entry.role === 'user' || entry.role === 'assistant')
    ) {
      const content = sanitizeText(entry.content, 2000);
      if (content) {
        clean.push({ role: entry.role, content });
      }
    }
  }
  return clean;
}

app.post('/api/chat', async (req, res) => {
  try {
    const body = (req.body ?? {}) as ChatRequestBody;
    const message = sanitizeText(body.message, 2000);
    if (!message) {
      res.status(400).json({ error: 'Please enter an enquiry message.' });
      return;
    }

    const documentTitle = sanitizeText(body.documentTitle, 120) || 'Band Information Brief';
    const documentText = sanitizeText(body.documentText, 20000);
    const history = sanitizeHistory(body.history);

    if (!documentText) {
      res.status(400).json({ error: 'No reference document content was provided.' });
      return;
    }

    const systemInstruction = [
      'You are the official Band Enquiry Assistant.',
      'Answer visitor, promoter, and fan enquiries strictly using the Reference Document provided below.',
      'Be concise, direct, and helpful (2-4 sentences unless a checklist or breakdown from the document is requested).',
      'If an enquiry asks for details not stated in the Reference Document, clearly state what is not listed and invite the visitor to submit the Booking Request form or email management directly.',
      '',
      `--- REFERENCE DOCUMENT: ${documentTitle} ---`,
      documentText,
      '--- END REFERENCE DOCUMENT ---',
    ].join('\n');

    const openAiKey = process.env.OPENAI_API_KEY?.trim();
    if (openAiKey) {
      const openAiMessages = [
        { role: 'system', content: systemInstruction },
        ...history.map((turn) => ({ role: turn.role, content: turn.content })),
        { role: 'user', content: message },
      ];

      const openAiResponse = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${openAiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: openAiMessages,
          max_tokens: 450,
        }),
      });

      if (!openAiResponse.ok) {
        const errPayload = await openAiResponse.text();
        console.error('OpenAI API error:', openAiResponse.status, errPayload);
        res.status(502).json({ error: 'Upstream OpenAI service returned an error.' });
        return;
      }

      const data = (await openAiResponse.json()) as {
        choices?: { message?: { content?: string } }[];
      };
      const reply = data.choices?.[0]?.message?.content?.trim();
      if (!reply) {
        res.status(502).json({ error: 'Assistant returned an empty response.' });
        return;
      }

      res.json({ reply, provider: 'openai' });
      return;
    }

    const geminiKey = process.env.GEMINI_API_KEY?.trim();
    if (!geminiKey || geminiKey === 'MY_GEMINI_API_KEY') {
      res.status(503).json({
        error:
          'API key is not configured yet. Please add GEMINI_API_KEY (or OPENAI_API_KEY) in Settings > Secrets.',
      });
      return;
    }

    const ai = new GoogleGenAI({
      apiKey: geminiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const contents = [
      ...history.map((turn) => ({
        role: turn.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: turn.content }],
      })),
      {
        role: 'user',
        parts: [{ text: message }],
      },
    ];

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents,
      config: {
        systemInstruction,
      },
    });

    const reply = response.text?.trim();
    if (!reply) {
      res.status(502).json({ error: 'Assistant returned an empty response.' });
      return;
    }

    res.json({ reply, provider: 'gemini' });
  } catch (error) {
    console.error('Chat endpoint error:', error);
    const rawMsg = error instanceof Error ? error.message : String(error);
    if (rawMsg.includes('403') || rawMsg.includes('PERMISSION_DENIED') || rawMsg.includes('API_KEY_INVALID')) {
      res.status(503).json({
        error: 'Please check your GEMINI_API_KEY (or OPENAI_API_KEY) in Settings > Secrets.',
      });
      return;
    }
    if (rawMsg.includes('429') || rawMsg.includes('RESOURCE_EXHAUSTED')) {
      res.status(429).json({
        error: 'AI quota limit reached right now. Please try again shortly or check Settings > Secrets.',
      });
      return;
    }
    res.status(500).json({ error: 'Unable to process your enquiry right now.' });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Application build not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
