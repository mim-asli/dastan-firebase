
'use server';

/**
 * @fileOverview A flow to test the validity of an Aval AI API key and endpoint.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const TestAvalaiInputSchema = z.object({
  apiKey: z.string(),
  endpoint: z.string(),
});

const TestAvalaiOutputSchema = z.object({
  status: z.enum(['valid', 'invalid']),
  error: z.string().optional(),
});

export async function testAvalaiApiKey(input: z.infer<typeof TestAvalaiInputSchema>): Promise<z.infer<typeof TestAvalaiOutputSchema>> {
    return testAvalaiApiKeyFlow(input);
}

const testAvalaiApiKeyFlow = ai.defineFlow(
  {
    name: 'testAvalaiApiKeyFlow',
    inputSchema: TestAvalaiInputSchema,
    outputSchema: TestAvalaiOutputSchema,
  },
  async ({ apiKey, endpoint }) => {
    try {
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
          model: "gpt-3.5-turbo", // Use a standard, common model for testing
          messages: [{ role: "user", content: "Say 'hello'" }],
          max_tokens: 5,
          stream: false,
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
            friendlyError = "اعتبار حساب Aval AI شما کافی نیست. لطفاً حساب خود را بررسی کنید. (خطای 402)";
        }
        return { status: 'invalid', error: friendlyError };
      }
    } catch (e: any) {
      return { status: 'invalid', error: e.message || 'یک خطای ناشناخته رخ داد. آدرس Endpoint را بررسی کنید.' };
    }
  }
);
