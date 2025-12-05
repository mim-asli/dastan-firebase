
'use server';

/**
 * @fileOverview A flow to test the validity of a Deepseek API key and endpoint.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';

const TestDeepseekApiKeyInputSchema = z.object({
  apiKey: z.string(),
  endpoint: z.string(),
});
const TestDeepseekApiKeyOutputSchema = z.object({
    status: z.enum(['valid', 'invalid']),
    error: z.string().optional(),
});

export type TestDeepseekApiKeyInput = z.infer<typeof TestDeepseekApiKeyInputSchema>;
export type TestDeepseekApiKeyOutput = z.infer<typeof TestDeepseekApiKeyOutputSchema>;


export const testDeepseekApiKeyFlow = ai.defineFlow(
  {
    name: 'testDeepseekApiKeyFlow',
    inputSchema: TestDeepseekApiKeyInputSchema,
    outputSchema: TestDeepseekApiKeyOutputSchema,
  },
  async ({apiKey, endpoint}) => {
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: 'deepseek-chat', // a default model to test
          messages: [{ role: 'user', content: 'test' }],
          max_tokens: 1,
        }),
      });

      if (response.status === 401) {
        return { status: 'invalid', error: 'Authentication failed. Check your API Key.' };
      }
      if (!response.ok) {
        const errorBody = await response.json();
        return { status: 'invalid', error: errorBody.error?.message || `Request failed with status ${response.status}` };
      }

      return { status: 'valid' };
    } catch (e: any) {
      console.error("Deepseek API Key test failed:", e.message);
      let error = e.message;
      if (e.cause?.code === 'ENOTFOUND') {
        error = `Could not resolve the endpoint address. Please check the URL.`
      }
      return { status: 'invalid', error };
    }
  }
);


// Wrapper function to be called from the client
export async function testDeepseekApiKey(input: TestDeepseekApiKeyInput): Promise<TestDeepseekApiKeyOutput> {
    return testDeepseekApiKeyFlow(input);
}
