import 'dotenv/config';
import OpenAI from 'openai';

const apiKey = process.env.GROQ_API_KEY;
const model = process.env.GROQ_SMOKE_MODEL || process.env.GROQ_MODEL;
const baseURL = 'https://api.groq.com/openai/v1';

const fail = (kind, details = {}) => {
  console.error('Groq smoke test failed:', { kind, ...details });
  process.exitCode = 1;
};

const run = async () => {
  if (!apiKey || !model) {
    fail('configuration', {
      missing: [
        ...(!apiKey ? ['GROQ_API_KEY'] : []),
        ...(!model ? ['GROQ_MODEL'] : []),
      ],
    });
    return;
  }

  let catalogResponse;
  try {
    catalogResponse = await fetch(`${baseURL}/models`, {
      headers: { Authorization: `Bearer ${apiKey}` },
      signal: AbortSignal.timeout(10_000),
    });
  } catch (err) {
    fail('network', { code: err.cause?.code ?? err.name });
    return;
  }

  if (!catalogResponse.ok) {
    fail('catalog', { status: catalogResponse.status });
    return;
  }

  const catalog = await catalogResponse.json();
  const models = Array.isArray(catalog.data) ? catalog.data : [];
  if (!models.some((item) => item.id === model)) {
    fail('model_not_in_catalog', {
      model,
      availableModels: models.map((item) => item.id),
    });
    return;
  }

  const groq = new OpenAI({
    apiKey,
    baseURL,
    maxRetries: 0,
    timeout: 15_000,
  });

  let completion;
  try {
    completion = await groq.chat.completions.create({
      model,
      temperature: 0,
      max_tokens: 20,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: 'Reply only with JSON: {"ok":true}.' },
        { role: 'user', content: 'Return the requested JSON.' },
      ],
    });
  } catch (err) {
    if (!err.status) {
      fail('network', { code: err.cause?.code ?? err.name });
      return;
    }

    fail('provider_or_model', {
      status: err.status,
      code: err.code ?? null,
    });
    return;
  }

  const content = completion.choices[0]?.message?.content;
  try {
    const result = JSON.parse(content);
    if (result.ok !== true) throw new Error('Unexpected JSON response');
  } catch {
    fail('invalid_json_response');
    return;
  }

  console.log(`Groq smoke test passed for model ${model}.`);
};

run().catch((err) => {
  fail('unexpected', { code: err.code ?? err.name });
});
