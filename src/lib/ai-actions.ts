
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

  // Read the body as text first, as the body can only be consumed once.
  const responseText = await response.text();

  if (!response.ok) {
    let errorMessage = "یک خطای ناشناخته در ارتباط با سرور رخ داد.";
    try {
      // Try to parse it as JSON, as Genkit often sends structured errors
      const errorData = JSON.parse(responseText);
      errorMessage = errorData.error?.message || errorData.message || errorMessage;
    } catch (e) {
      // If parsing fails, the error response was likely not JSON. Use the raw text.
      if (responseText) {
        errorMessage = responseText;
      }
    }
    throw new Error(errorMessage);
  }

  try {
    // If the response was ok, parse the text as JSON.
    const result = JSON.parse(responseText);
    return result as O;
  } catch (error) {
    console.error("Failed to parse successful response as JSON:", error);
    throw new Error("پاسخ دریافتی از سرور معتبر نبود.");
  }
}
