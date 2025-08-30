
import {z} from 'zod';

/**
 * Contains all the Zod schemas used for data validation, 
 * especially for AI model inputs and outputs.
 */

export const EnemySchema = z.object({
    id: z.string().describe("A unique identifier for the enemy in this combat scene."),
    name: z.string().describe("The name of the enemy."),
    health: z.number().describe("The current health of the enemy."),
    maxHealth: z.number().describe("The maximum health of the enemy."),
    attack: z.number().describe("The enemy's attack power."),
    defense: z.number().describe("The enemy's defense power."),
    ap: z.number().describe("The enemy's current action points."),
    maxAp: z.number().describe("The enemy's maximum action points."),
});

export const PlayerStateSchema = z.object({
  health: z.number().describe("Player's current health. Max 100. At 0, the player dies."),
  sanity: z.number().describe("Player's current sanity. Max 100. Low sanity (below 30) can cause hallucinations or negative effects."),
  hunger: z.number().describe("Player's current satiety level. 100 is full, 0 is starving. At 0, the player starts losing health."),
  thirst: z.number().describe("Player's current hydration level. 100 is fully hydrated, 0 is dehydrated. At 0, the player starts losing health."),
  stamina: z.number().optional().describe("Player's current stamina/energy. Max 100. Physical actions consume stamina."),
  mana: z.number().optional().describe("Player's current magical energy. Max 100. Casting spells consumes mana."),
  ap: z.number().describe("Player's current action points for combat."),
  maxAp: z.number().describe("Player's maximum action points for combat."),
});

export const WorldStateSchema = z.object({
    day: z.number().describe("The current day number in the game world."),
    time: z.string().describe("The current time of day. Be descriptive (e.g., 'Early Morning', 'Noon', 'Late Afternoon', 'Midnight')."),
    weather: z.string().optional().describe("The current weather (e.g., 'Sunny', 'Raining', 'Foggy').")
});

export const ActiveEffectSchema = z.object({
    name: z.string().describe("The name of the effect (e.g., 'Sandstorm', 'Well Fed', 'Poisoned')."),
    type: z.enum(['buff', 'debuff']).describe("The type of effect: 'buff' for positive, 'debuff' for negative."),
    description: z.string().describe("A brief description of the effect's impact on the player."),
});
