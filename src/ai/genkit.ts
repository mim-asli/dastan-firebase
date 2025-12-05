
import { genkit, GenkitError } from 'genkit';
import { googleAI } from '@genkit-ai/googleai';
import { ollama } from '@genkit-ai/ollama';
import type { ModelConfig } from '@/lib/types';
import { defineTool } from 'genkit/tool';
import { z } from 'zod';

export const ai = genkit({
  plugins: [
    googleAI({
      // This is required for API key pass-through.
      allowJavascriptFunctions: true,
    }),
    ollama({
        models: [{ name: 'gemma:2b' }],
        serverAddress: 'http://127.0.0.1:11434',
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
    return ollama('gemma:2b', {
        serverAddress: config.endpoint,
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
