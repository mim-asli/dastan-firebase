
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
      // The user should provide the full chat completions endpoint.
      const testEndpoint = endpoint;

      const response = await fetch(testEndpoint, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: "deepseek-chat", // Use a standard model for testing
          messages: [{ role: "user", content: "Say 'hello'" }],
          max_tokens: 5,
          stream: false, // Ensure we get a non-streamed response
        }),
      });

      if (response.ok) {
        // We could optionally check if the response body contains expected content
        const result = await response.json();
        if (result.choices && result.choices.length > 0) {
            return { status: 'valid' };
        } else {
            return { status: 'invalid', error: `پاسخ معتبر نبود: ${JSON.stringify(result)}` };
        }
      } else {
        const errorBody = await response.text();
        return { status: 'invalid', error: `سرور با وضعیت ${response.status} پاسخ داد: ${errorBody}` };
      }
    } catch (e: any) {
      // Catches network errors, invalid URLs, etc.
      return { status: 'invalid', error: e.message || 'یک خطای ناشناخته رخ داد' };
    }
  }
);
