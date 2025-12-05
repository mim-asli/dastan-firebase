
import { genkit, GenkitError } from 'genkit';
import { googleAI } from '@genkit-ai/googleai';
import type { ModelConfig } from '@/lib/types';

export const ai = genkit({
  plugins: [
    googleAI({
      // This is required for API key pass-through.
      allowJavascriptFunctions: true,
    }),
  ],
  // We are running in a serverless environment, so we don't want to use the
  // default file-based registry.
  flowStateStore: 'firebase',
  traceStore: 'firebase',
  // This is required to allow Genkit to startup in a serverless environment.
  startupTimeout: 1000,
});


/**
 * Gets the appropriate AI model based on the client-provided configuration.
 * This allows for dynamic model selection (e.g., local vs. cloud) per request.
 * @param {ModelConfig} config - The model configuration sent from the client.
 * @returns An AI model reference.
 */
export function getModel(config: ModelConfig) {
  if (config?.provider === 'local') {
    // NOTE: The 'ollama' plugin was removed due to dependency conflicts.
    // This functionality needs to be restored once the package is fixed.
    throw new GenkitError({
        status: 'UNIMPLEMENTED',
        message: 'Local LLM provider is currently disabled due to a package conflict. Please use Gemini.',
    });
  }
  
  if (config?.provider === 'gemini') {
    // For Gemini, we pass the API key to a specific model.
    return googleAI.model('gemini-1.5-flash-latest', {
      apiKey: config.apiKey,
    });
  }

  // Fallback or default behavior if no config is provided.
  // This will use the globally configured googleAI plugin.
  return googleAI.model('gemini-1.5-flash-latest');
}
