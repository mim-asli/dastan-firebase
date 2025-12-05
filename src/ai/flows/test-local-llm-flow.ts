
'use server';

import { ai } from '@/ai/genkit';
import { z } from 'zod';

export const testLocalLlm = ai.defineFlow(
  {
    name: 'testLocalLlm',
    inputSchema: z.object({
        endpoint: z.string(),
    }),
    outputSchema: z.object({
      status: z.enum(['valid', 'invalid']),
      message: z.string(),
    }),
  },
  async ({ endpoint }) => {
    try {
      const response = await fetch(endpoint);
      if (!response.ok) {
        throw new Error(`سرور با وضعیت ${response.status} پاسخ داد.`);
      }
      // Depending on the local server, you might want to check
      // the response body as well, e.g. for Ollama list models endpoint.
      // For now, a successful connection is enough.
      return { status: 'valid', message: 'اتصال به سرور محلی موفقیت‌آمیز بود.' };
    } catch (e: any) {
      console.error('Local LLM test failed', e);
      let message = 'اتصال به سرور محلی ناموفق بود.';
      if (e.message?.includes('fetch failed')) {
        message = 'اتصال به آدرس وارد شده ممکن نیست. آیا سرور در حال اجراست؟';
      }
      return { status: 'invalid', message };
    }
  }
);
