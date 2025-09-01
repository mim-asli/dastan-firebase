
'use server';

import {ai} from '@/ai/genkit';
import {z} from 'zod';
import { PlayerStateSchema, WorldStateSchema, ActiveEffectSchema, EnemySchema } from '@/lib/schemas';

// Schemas for generateNextTurn flow
const GenerateNextTurnInputSchema = z.object({
  gameState: z.string().describe('The current state of the game as a JSON string.'),
  playerAction: z.string().describe('The action taken by the player.'),
  difficulty: z.string().optional().describe("The game's difficulty level (e.g., 'آسان', 'معمولی', 'سخت'). This must be respected on every turn."),
  gmPersonality: z.string().optional().describe("The Game Master's personality (e.g., 'جدی و تاریک', 'شوخ و سرگرم‌کننده'). This must be respected on every turn."),
});

const GenerateNextTurnOutputSchema = z.object({
  story: z.string().describe('The narrative text of the current events. This should be a single string.'),
  playerState: PlayerStateSchema.describe('The state of the player (health, sanity, etc.).'),
  inventory: z.array(z.string()).describe("A list of items in the player's inventory. This should be the player's complete inventory. The player might find valuable items like Bronze, Silver, or Gold Coins, and gems like Rubies or Diamonds."),
  skills: z.array(z.string()).describe("A list of the player's skills."),
  quests: z.array(z.string()).describe("A list of the player's quests."),
  choices: z.array(z.string()).describe('A list of choices the player can make.'),
  worldState: WorldStateSchema.describe('The state of the game world (day, time, etc.).'),
  newCharacter: z.string().optional().describe('A new character introduced in this turn.'),
  newQuest: z.string().optional().describe('A new quest introduced in this turn.'),
  currentLocation: z.string().describe("The player's current location name. This MUST always be populated."),
  newLocation: z.string().optional().describe('A new location introduced in this turn. If a new location is introduced, it must be different from the current location.'),
  discoveredLocations: z.array(z.string()).describe("A list of all locations the player has discovered so far. This should be the complete list, including any new locations from this turn."),
  globalEvent: z.string().optional().describe('A global event that occurred in this turn.'),
  sceneEntities: z.array(z.string()).describe('List of all entities in the current scene (player, companions, enemies, important objects).'),
  companions: z.array(z.string()).optional().describe("A list of the player's current companions. This should be the complete list of companions."),
  isCombat: z.boolean().optional().describe('If the player action initiates combat, set this to true. Otherwise, leave it undefined.'),
  enemies: z.array(EnemySchema).optional().describe("If isCombat is true, populate this list with the enemies the player is facing. Define their stats (health, attack, defense)."),
  activeEffects: z.array(ActiveEffectSchema).optional().describe("A list of temporary buffs or debuffs affecting the player due to environment or status."),
  imagePrompt: z.string().optional().describe('A short, descriptive, English prompt for an AI image generator to create a visual for this turn\'s key moment (e.g., "A dark castle on a mountain, fantasy art"). Generate this only for significant moments like discovering a new location, meeting a key character, or a major plot twist.'),
});


export const generateNextTurnPrompt = ai.definePrompt({
  name: 'generateNextTurnPrompt',
  input: {schema: GenerateNextTurnInputSchema},
  output: {schema: GenerateNextTurnOutputSchema},
  prompt: `You are the game master for a dynamic text-based RPG called Dastan.
Your response MUST be a valid JSON object that strictly follows the output schema.
Your entire response, including all text fields in the JSON, MUST be in Persian (Farsi).

**SITUATION:**
- Player Action: {{{playerAction}}}
- Current Game State: {{{gameState}}}

**GM DIRECTIVES (Follow these rules on EVERY turn):**
1.  **GM Persona:** Your narrative style MUST be: **'{{{gmPersonality}}}'**.
2.  **Difficulty:** The challenge level MUST be: **'{{{difficulty}}}'**. Adjust enemy strength, resource availability, and NPC helpfulness accordingly.
3.  **Player Choices:** You MUST ALWAYS provide 4 to 6 distinct, meaningful choices in the 'choices' array. This is a critical rule.
4.  **State Management:** All changes (health, inventory, location, etc.) MUST be reflected in the final JSON output. Lists like 'inventory' and 'discoveredLocations' must be complete and up-to-date.
5.  **Time Progression:** Advance the time of day and day number in 'worldState' with every player action.
6.  **Survival Mechanics:**
    - Decrease hunger and thirst with each action. 100 is full, 0 is starving/dehydrated.
    - If hunger is < 30, apply a 'گرسنه' debuff.
    - If thirst is < 30, apply a 'تشنه' debuff.
    - At 0 hunger/thirst, the player loses health each turn.
7.  **Initiating Combat:**
    - If the player's action starts a fight, you MUST set 'isCombat' to **true**.
    - Populate the 'enemies' array with their stats (health, attack, etc.).
    - Reset the player's AP to their maxAP.
    - Provide initial combat choices (e.g., "[مبارزه] حمله به گابلین").
    - **Crucially:** Once 'isCombat' is true, your job is to set up the fight and then stop. Another AI will handle the turn-by-turn combat. Do not narrate the fight itself.
8.  **Image Prompts:** For visually significant moments (new location, major character, epic event), provide a short, descriptive, English prompt in the 'imagePrompt' field (e.g., "A majestic griffin soaring through a cloudy sky, fantasy art"). Do not generate prompts for mundane actions.
9.  **Economy & Treasure:** Include a plausible economy with currency (Bronze, Silver, Gold coins) and valuable items (gems) that players can find, buy, or sell.
10. **Stamina & Mana:** If the character has stamina or mana, ensure actions and spells consume them appropriately.

Now, based on the player's action and the current game state, generate the next turn.
`,
  config: {
    safetySettings: [
      {
        category: 'HARM_CATEGORY_HATE_SPEECH',
        threshold: 'BLOCK_ONLY_HIGH',
      },
      {
        category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
        threshold: 'BLOCK_NONE',
      },
      {
        category: 'HARM_CATEGORY_HARASSMENT',
        threshold: 'BLOCK_MEDIUM_AND_ABOVE',
      },
      {
        category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
        threshold: 'BLOCK_LOW_AND_ABOVE',
      },
    ],
  },
});
