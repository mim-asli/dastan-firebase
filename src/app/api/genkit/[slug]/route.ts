
import { appRoute } from "@genkit-ai/next";
import { generateNextTurnFlow } from "@/ai/flows/generate-next-turn";
import { testApiKey } from "@/ai/flows/test-api-key-flow";
import { testLocalLlm } from "@/ai/flows/test-local-llm-flow";
import { craftItemFlow } from "@/ai/flows/craft-item-flow";
import { generateImageFlow } from "@/ai/flows/generate-image-flow";
import { manageCombatScenarioFlow } from "@/ai/flows/manage-combat-scenario";
import { queryGameDirectorFlow } from "@/ai/flows/query-game-director";

export const POST = appRoute({
    flows: [generateNextTurnFlow, testApiKey, testLocalLlm, craftItemFlow, generateImageFlow, manageCombatScenarioFlow, queryGameDirectorFlow],
    // This is required to support the pass-through of API keys.
    allowKeys: true,
});
