
"use client"

import { generateNextTurn } from "@/ai/flows/generate-next-turn";

/**
 * This file contains client-side actions for interacting with the Genkit API route.
 * It abstracts the fetch calls and includes the necessary settings from context.
 */

// A generic function to run any flow by its name (slug).
export async function runFlow<I, O>(
  slug: string,
  input: I
): Promise<O> {
  // For now, we only have one flow. We can expand this later.
  if (slug === 'generateNextTurnFlow') {
    // @ts-ignore
    return await generateNextTurn(input);
  }
  
  throw new Error(`Flow "${slug}" not found.`);
}
