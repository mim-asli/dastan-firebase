
'use server';

/**
 * @fileOverview A flow to test the validity of a Google Gemini API key.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';

const TestApiKeyInputSchema = z.string();
const TestApiKeyOutputSchema = z.object({
    status: z.enum(['valid', 'invalid', 'quota_exceeded']),
    error: z.string().optional(),
});

export type TestApiKeyOutput = z.infer<typeof TestApiKeyOutputSchema>;


export const testApiKeyFlow = ai.defineFlow(
  {
    name: 'testApiKeyFlow',
    inputSchema: TestApiKeyInputSchema,
    outputSchema: TestApiKeyOutputSchema,
  },
  async (apiKey) => {
    // We create a temporary AI instance with the key to test.
    // This avoids interfering with the global AI instance.
    const testAi = ai.create({
        plugins: [
            ai.plugin('google-ai', {
                api: {
                    apiKey,
                }
            })
        ],
        // Prevent telemetry and state storage for this temporary instance
        flowStateStore: 'noop',
        traceStore: 'noop',
    });

    try {
      // Use a very small, fast model for the test to minimize cost and time.
      await testAi.generate({
        model: 'gemini-pro',
        prompt: 'test',
        config: { maxOutputTokens: 1 },
      });
      return { status: 'valid' };
    } catch (e: any) {
      console.error("API Key test failed:", e.message);
      let status: TestApiKeyOutput['status'] = 'invalid';
      if (e.message?.includes('429')) {
        status = 'quota_exceeded';
      }
      return { status, error: e.message };
    }
  }
);


// Wrapper function to be called from the client
export async function testApiKey(apiKey: string): Promise<TestApiKeyOutput> {
    return testApiKeyFlow(apiKey);
}
