
import { appRoute } from "@genkit-ai/next";
import { generateNextTurnFlow } from "@/ai/flows/generate-next-turn";
import { testApiKey } from "@/ai/flows/test-api-key-flow";
import { testLocalLlm } from "@/ai/flows/test-local-llm-flow";

export const POST = appRoute({
    flows: [generateNextTurnFlow, testApiKey, testLocalLlm],
    // This is required to support the pass-through of API keys.
    allowKeys: true,
});
