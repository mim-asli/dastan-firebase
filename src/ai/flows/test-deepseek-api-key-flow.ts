
'use server';

/**
 * @fileOverview A flow to test the validity of a Deepseek API key and endpoint.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const TestDeepseekInputSchema = z.object({
  apiKey: z.string(),
  endpoint: z.string().url(),
});

const TestDeepseekOutputSchema = z.object({
  status: z.enum(['valid', 'invalid']),
  error: z.string().optional(),
});

export async function testDeepseekApiKey(input: z.infer<typeof TestDeepseekInputSchema>): Promise<z.infer<typeof TestDeepseekOutputSchema>> {
    return testDeepseekApiKeyFlow(input);
}

// Note: This flow uses a simple fetch call because there isn't a native Genkit
// plugin for Deepseek. This is a common pattern for integrating with services
// that are not directly supported by a plugin.
const testDeepseekApiKeyFlow = ai.defineFlow(
  {
    name: 'testDeepseekApiKeyFlow',
    inputSchema: TestDeepseekInputSchema,
    outputSchema: TestDeepseekOutputSchema,
  },
  async ({ apiKey, endpoint }) => {
    try {
      const response = await fetch(`${endpoint}/models`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        // We could optionally check if the response body contains expected models
        return { status: 'valid' };
      } else {
        const errorBody = await response.text();
        return { status: 'invalid', error: `Server responded with ${response.status}: ${errorBody}` };
      }
    } catch (e: any) {
      // Catches network errors, invalid URLs, etc.
      return { status: 'invalid', error: e.message || 'An unknown error occurred' };
    }
  }
);
