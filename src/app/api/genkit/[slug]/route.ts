
import { appRoute } from "@genkit-ai/next";
import { generateNextTurnFlow } from "@/ai/flows/generate-next-turn";

export const POST = appRoute({
    flows: [generateNextTurnFlow],
});
