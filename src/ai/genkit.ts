
import {genkit, type Model} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';
import {configureGenkit} from '@genkit-ai/next';

configureGenkit({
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
