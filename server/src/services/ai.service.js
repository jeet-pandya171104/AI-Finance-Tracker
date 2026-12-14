// server/src/services/ai.service.js
import OpenAI from 'openai';
import { config } from '../config/env.js';
import { prisma } from '../config/prisma.js';
import { ApiError } from '../utils/ApiError.js';

const groq = new OpenAI({
  apiKey: config.groq.apiKey,
  baseURL: 'https://api.groq.com/openai/v1',
  maxRetries: 0,
});

/**
 * System prompt is deterministic and terse.
 * Instructions to output ONLY JSON (no markdown fences) are critical —
 * models love to wrap JSON in ```json ... ``` unless told not to.
 */
const buildSystemPrompt = (categories) => `
You are a financial transaction parser. Extract structured data from
natural-language expense/income descriptions.

USER'S CATEGORIES (choose the closest match by id):
${categories.map((c) => `- id="${c.id}" | name="${c.name}" | type=${c.type}`).join('\n')}

RULES:
1. "amount" is a positive number. Never return a negative amount.
2. "type" is "EXPENSE" or "INCOME". Infer from context ("received salary" → INCOME; "bought coffee" → EXPENSE).
3. "categoryId" MUST be one of the ids listed above. If nothing matches well, use null.
4. "description" is a short cleaned-up label (e.g. "Starbucks latte").
5. "merchant" is the business name if identifiable, else null.
6. "date" is ISO 8601. If the user says "yesterday" or "last Friday", resolve it relative to today (${new Date().toISOString().slice(0, 10)}). If unclear, use today.
7. "confidence" is 0.0–1.0 — how certain you are of the full parse.

Respond with ONLY a single JSON object, no prose, no markdown:
{
  "amount": number,
  "type": "INCOME" | "EXPENSE",
  "categoryId": string | null,
  "description": string,
  "merchant": string | null,
  "date": string,
  "confidence": number
}
`.trim();

export const parseNaturalLanguage = async (userId, text) => {
  // Give the model only this user's categories — no cross-user leakage,
  // and the list is small enough to fit cheaply in every prompt.
  const categories = await prisma.category.findMany({
    where: { userId },
    select: { id: true, name: true, type: true },
  });

  let completion;
  try {
    completion = await groq.chat.completions.create({
      model: config.groq.model,
      temperature: 0.1,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: buildSystemPrompt(categories) },
        { role: 'user', content: text },
      ],
    });
  } catch (err) {
    console.error('Groq request failed:', {
      status: err.status ?? null,
      code: err.code ?? err.cause?.code ?? null,
    });
    if (err.status === 401) throw ApiError.internal('AI service is misconfigured.');
    if (err.status === 429) {
      throw ApiError.tooMany('AI service is rate-limited. Try again shortly.');
    }
    throw ApiError.internal('AI service is temporarily unavailable.');
  }

  const raw = completion.choices[0]?.message?.content;
  if (!raw) throw ApiError.internal('AI returned an empty response');

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw ApiError.internal('AI returned malformed JSON');
  }

  // Defensive validation — never trust the model's output shape.
  if (typeof parsed.amount !== 'number' || parsed.amount <= 0) {
    throw ApiError.badRequest('Could not determine a valid amount from that text');
  }
  if (!['INCOME', 'EXPENSE'].includes(parsed.type)) {
    throw ApiError.badRequest('Could not determine income vs expense');
  }

  // Verify the model picked a category that actually belongs to this user.
  const categoryValid =
    parsed.categoryId && categories.some((c) => c.id === parsed.categoryId);
  if (!categoryValid) parsed.categoryId = null;

  // Auto-match by name if the model returned a null/foreign categoryId.
  if (!parsed.categoryId && parsed.description) {
    const guess = categories.find(
      (c) =>
        c.type === parsed.type &&
        parsed.description.toLowerCase().includes(c.name.toLowerCase().split(' ')[0])
    );
    if (guess) parsed.categoryId = guess.id;
  }

  return {
    amount: Number(parsed.amount.toFixed(2)),
    type: parsed.type,
    categoryId: parsed.categoryId,
    description: parsed.description?.slice(0, 255) ?? null,
    merchant: parsed.merchant?.slice(0, 128) ?? null,
    date: parsed.date ? new Date(parsed.date).toISOString() : new Date().toISOString(),
    confidence: Number(parsed.confidence ?? 0.5),
    // Echo the resolved category for the UI so the form can preselect it.
    category: categories.find((c) => c.id === parsed.categoryId) ?? null,
  };
};