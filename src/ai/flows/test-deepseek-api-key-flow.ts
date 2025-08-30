
'use server';

/**
 * @fileOverview A flow to test the validity of a Deepseek API key and endpoint.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const TestDeepseekInputSchema = z.object({
  apiKey: z.string(),
  endpoint: z.string(), // Removed .url() to allow for custom validation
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
      // Validate the endpoint URL before making a request
      if (!endpoint.startsWith('https://')) {
        return { status: 'invalid', error: 'آدرس Endpoint باید با "https://" شروع شود.' };
      }
      
      const response = await fetch(endpoint, {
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
        const result = await response.json();
        if (result.choices && result.choices.length > 0) {
            return { status: 'valid' };
        } else {
            return { status: 'invalid', error: `پاسخ معتبر نبود: ${JSON.stringify(result)}` };
        }
      } else {
        const errorBody = await response.text();
        let friendlyError = `سرور با وضعیت ${response.status} پاسخ داد: ${errorBody}`;
        if (response.status === 401) {
            friendlyError = "کلید API نامعتبر است. (خطای 401)";
        } else if (response.status === 402) {
            friendlyError = "اعتبار حساب DeepSeek شما کافی نیست. لطفاً حساب خود را بررسی کنید. (خطای 402)";
        }
        return { status: 'invalid', error: friendlyError };
      }
    } catch (e: any) {
      // Catches network errors, invalid URLs, etc.
      return { status: 'invalid', error: e.message || 'یک خطای ناشناخته رخ داد. آدرس Endpoint را بررسی کنید.' };
    }
  }
);
