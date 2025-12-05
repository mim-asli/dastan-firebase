
'use server';

import { ai } from '@/ai/genkit';
import { z } from 'zod';

export const testApiKey = ai.defineFlow(
  {
    name: 'testApiKey',
    inputSchema: z.string(),
    outputSchema: z.object({
      status: z.enum(['valid', 'invalid']),
      message: z.string(),
    }),
  },
  async (apiKey) => {
    // This flow uses a dynamic, temporary Google AI plugin instance
    // to test the provided key without affecting the global configuration.
    try {
      const { TestGoogleAI } = await import('@genkit-ai/googleai');
      const testAi = new TestGoogleAI({ apiKey });
      await testAi.generate({
        model: 'gemini-1.5-flash-latest',
        prompt: 'Give a one-word response.',
        config: {
          maxOutputTokens: 1,
        }
      });
      return { status: 'valid', message: 'کلید معتبر است و کار می‌کند.' };
    } catch (e: any) {
      console.error('API key test failed', e);
      let message = 'کلید نامعتبر است.';
      if (e.message?.includes('API key not valid')) {
        message = 'کلید API ارائه شده معتبر نیست. لطفاً آن را بررسی کنید.';
      } else if (e.message?.includes('fetch failed')) {
        message = 'خطای شبکه. آیا به اینترنت متصل هستید؟';
      }
      return { status: 'invalid', message };
    }
  }
);
