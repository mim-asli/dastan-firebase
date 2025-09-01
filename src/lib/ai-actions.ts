
"use client"

import { useSettingsContext } from "@/context/settings-context";

/**
 * This file contains client-side actions for interacting with the Genkit API route.
 * It abstracts the fetch calls and includes the necessary settings from context.
 */

// A generic function to run any flow by its name (slug).
export async function runFlow<I, O>(
  slug: string,
  input: I
): Promise<O> {
  // Since this is a client component, we can't use the useSettingsContext hook directly.
  // Instead, we retrieve the settings from localStorage. This is a safe way to
  // pass settings to the server without exposing them in the client-side code.
  const settingsJson = localStorage.getItem("dastan-settings");
  if (!settingsJson) {
      throw new Error("تنظیمات بازی یافت نشد. لطفاً صفحه را رفرش کنید.");
  }
  const settings = JSON.parse(settingsJson);

  const response = await fetch(`/api/genkit/${slug}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ input, settings }),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error?.message || "یک خطای ناشناخته در ارتباط با سرور رخ داد.");
  }

  const result = await response.json();
  return result as O;
}
