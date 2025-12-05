
'use server';

import { ai } from '@/ai/genkit';
import {
    PlayerStateSchema,
    WorldStateSchema,
    ActiveEffectSchema,
    EnemySchema,
} from '@/lib/schemas';
import type { GenerateNextTurnInput, GenerateNextTurnOutput } from '@/lib/types';
import { z } from 'zod';

const GenerateNextTurnOutputSchema = z.object({
    story: z.string().describe("The next segment of the story. This should be a descriptive and engaging narrative that continues from the player's action. It must be written in Persian."),
    playerState: PlayerStateSchema.describe("The player's updated state after the turn."),
    inventory: z.array(z.string()).describe("The player's full inventory list after this turn's events."),
    skills: z.array(z.string()).describe("The player's full list of skills."),
    quests: z.array(z.string()).describe("The player's current list of active quests or objectives."),
    choices: z.array(z.string()).describe("A list of 3-5 diverse and interesting choices for the player to make next. These should be short, actionable, and in Persian."),
    worldState: WorldStateSchema.describe("The updated state of the game world."),
    newCharacter: z.string().optional().describe("If a new, important character is introduced, state their name."),
    newQuest: z.string().optional().describe("If a new quest is started, state its title."),
    currentLocation: z.string().describe("The player's current location in the world."),
    newLocation: z.string().optional().describe("If the player discovers a new location, state its name."),
    discoveredLocations: z.array(z.string()).describe("The full list of all locations the player has discovered so far."),
    globalEvent: z.string().optional().describe("If a major, world-changing event happens, describe it briefly."),
    sceneEntities: z.array(z.string()).describe("A list of all characters, creatures, and key objects currently in the scene with the player."),
    companions: z.array(z.string()).optional().describe("A list of the names of any companions currently with the player."),
    isCombat: z.boolean().describe("Set to true if the story is entering a combat scenario, otherwise false."),
    enemies: z.array(EnemySchema).optional().describe("A list of enemies if isCombat is true."),
    activeEffects: z.array(ActiveEffectSchema).optional().describe("Any temporary status effects on the player."),
    imagePrompt: z.string().optional().describe("If a visually significant event occurs, provide a concise, dramatic, and descriptive prompt for an image generation model (in English). Example: 'A lone warrior stands on a cliff overlooking a stormy sea, dark fantasy, cinematic lighting.'"),
});

const prompt = ai.definePrompt({
    name: 'generateNextTurnPrompt',
    input: { schema: z.object({ gameState: z.string(), playerAction: z.string(), difficulty: z.string(), gmPersonality: z.string() }) },
    output: { schema: GenerateNextTurnOutputSchema },
    prompt: `You are the Game Master for a text-based RPG. Your personality is: {{{gmPersonality}}}. The game's difficulty is set to: {{{difficulty}}}.
The player's action is: "{{{playerAction}}}".
The current game state is:
{{{gameState}}}

Your task is to generate the next turn of the game.
1.  Write a compelling story segment in Persian that continues the narrative based on the player's action and the current state.
2.  Update the player's state (health, sanity, etc.) based on their actions and the story. Be realistic with changes.
3.  Update the inventory, skills, and quests.
4.  Provide 3-5 interesting and varied choices for the player to take next.
5.  If combat begins, set isCombat to true and define the enemies.
6.  Update the world state (time, weather).
7.  If a visually interesting moment happens, create a prompt for an image generator (in English).
8.  Strictly follow the output schema.
`
});

export const generateNextTurnFlow = ai.defineFlow(
    {
        name: 'generateNextTurnFlow',
        inputSchema: z.object({
            gameState: z.string(),
            playerAction: z.string(),
            difficulty: z.string(),
            gmPersonality: z.string(),
        }),
        outputSchema: GenerateNextTurnOutputSchema,
    },
    async (input) => {
        const { output } = await prompt(input);
        return output!;
    }
);

// Wrapper for client-side calling
export async function generateNextTurn(input: GenerateNextTurnInput): Promise<GenerateNextTurnOutput> {
    return generateNextTurnFlow(input);
}
