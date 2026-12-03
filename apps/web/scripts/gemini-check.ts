// Verifies the Gemini API key and model choice with one small request. Never prints the key.
// Usage: npm run gemini:check   (reads GEMINI_API_KEY and GEMINI_MODEL from .env or the environment)
import { env } from "../src/lib/env";
import { costUsd } from "../src/lib/cost";
import { GeminiError, generate, listModels, modelChain } from "../src/lib/research/gemini";

async function main() {
  if (!env.geminiKey) {
    console.error("GEMINI_API_KEY is not set. Create a key in Google AI Studio and add it to .env (local) or your Vercel project settings.");
    process.exit(1);
  }
  console.log(`Configured models, in order: ${modelChain().join(" → ")}`);

  try {
    const available = await listModels();
    for (const m of modelChain()) console.log(`  ${available.includes(m) ? "available" : "NOT listed for this key"}: ${m}`);
  } catch (e) {
    console.error(`Could not list models: ${e instanceof Error ? e.message : String(e)}`);
  }

  const started = Date.now();
  try {
    const r = await generate("In one sentence, what is a CRM?", { maxOutputTokens: 200 });
    console.log(`\nTest request OK in ${Date.now() - started} ms`);
    console.log(`  model version: ${r.model}`);
    console.log(`  finish reason: ${r.finishReason}`);
    console.log(`  tokens: ${r.usage.inputTokens} in, ${r.usage.outputTokens} out (estimated cost $${costUsd(r.model, r.usage).toFixed(6)})`);
    console.log(`  answer: ${r.text.slice(0, 200)}`);
  } catch (e) {
    const code = e instanceof GeminiError ? ` [${e.code}]` : "";
    console.error(`\nTest request FAILED${code}: ${e instanceof Error ? e.message : String(e)}`);
    process.exit(1);
  }
}

main();
