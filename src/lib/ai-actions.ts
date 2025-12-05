
"use client"

import type { ModelConfig } from './types';

/**
 * This file contains client-side actions for interacting with the Genkit API route.
 * It abstracts the fetch calls.
 */

// A generic function to run any flow by its name (slug).
export async function runFlow<I, O>(
  slug: string,
  input: I,
  modelConfig?: ModelConfig
): Promise<O> {
    const response = await fetch(`/api/genkit/${slug}`, {
        method: 'POST',
        headers: {
        'Content-Type': 'application/json',
        },
        body: JSON.stringify({ input, modelConfig }),
    });

    if (!response.ok) {
        const errorData = await response.json();
        const errorMessage = errorData?.error?.message || errorData.error || `Flow execution failed with status: ${response.status}`;
        throw new Error(errorMessage);
    }

    const result = await response.json();
    return result.output;
}
