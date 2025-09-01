
import { appRoute } from "@genkit-ai/next";

// Import all flows so that they are registered with Genkit
import '@/ai/flows/craft-item-flow';
import '@/ai/flows/generate-image-flow';
import '@/ai/flows/generate-next-turn';
import '@/ai/flows/manage-combat-scenario';
import '@/ai/flows/query-game-director';

export const POST = appRoute();
